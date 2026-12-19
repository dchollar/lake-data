let siteId;
let characteristicId;
let selectedCharacteristic;
let selectedLocation;
let chart;
const baseUri = appBaseUri("public/");

appReady(function () {

    elementById("sitesChoice").addEventListener("change", function () {
        hideMessage();
        siteId = this.value;
        characteristicId = undefined;
        selectedCharacteristic = undefined;
        elementById("locationSelectionDiv").innerHTML = "";
        getCharacteristics();
    });

    elementById("characteristicsChoice").addEventListener("change", async function () {
        hideMessage();
        characteristicId = this.value;
        try {
            selectedCharacteristic = await requestJson(baseUri + "public/api/characteristics/" + characteristicId);
            if (siteId) {
                getLocations();
            } else {
                elementById("locationSelectionDiv").innerHTML = "";
            }
        } catch (error) {
            console.error(error);
        }
    });

    elementById("submitButton").addEventListener("click", async function () {
        hideMessage();

        let locationId = undefined;
        if (siteId && selectedCharacteristic && selectedCharacteristic.type !== 'EVENT') {
            locationId = elementById("locationsChoice").value;
            await getSelectedLocation(locationId);
        } else {
            selectedLocation = undefined;
        }

        if (siteId && characteristicId) {
            let url = buildSubmitUrl(locationId);
            try {
                const measurements = await requestJson(url);
                buildResultDiv(measurements);
                buildChartDiv(measurements);
            } catch (error) {
                showRequestError(error);
            }
        }
    });
});

function buildSubmitUrl(locationId) {
    let url = baseUri + "public/api/measurements?siteId=" + siteId + "&characteristicId=" + characteristicId;
    if (locationId) {
        url += '&locationId=' + locationId;
    }
    let fromDate = elementById("fromDateChoice").value;
    if (fromDate) {
        url += '&fromDate=' + fromDate;
    }
    let toDate = elementById("toDateChoice").value;
    if (toDate) {
        url += '&toDate=' + toDate;
    }
    let fundingSourceId = elementById("fundingSourceChoice").value;
    if (fundingSourceId) {
        url += '&fundingSourceId=' + fundingSourceId;
    }
    return url
}

async function getCharacteristics() {
    try {
        buildCharacteristicsChoice(await requestJson(baseUri + "public/api/sites/" + siteId + "/characteristics"));
    } catch (error) {
        console.error(error);
    }
}

function buildCharacteristicsChoice(characteristics) {
    let options = '<option value=""></option>';
    for (let characteristic of characteristics) {
        options += '<option value="' + characteristic.id + '">' + characteristic.description + '</option>';
    }
    elementById("characteristicsChoice").innerHTML = options;
}

async function getLocations() {
    if (siteId && selectedCharacteristic && selectedCharacteristic.type !== 'EVENT') {
        try {
            buildLocationsChoice(await requestJson(baseUri + "public/api/sites/" + siteId + "/locations?characteristicId=" + characteristicId + "&restricted=true"));
        } catch (error) {
            console.error(error);
        }
    } else {
        elementById("locationSelectionDiv").innerHTML = "";
    }
}

function buildLocationsChoice(locations) {
    let locationOptions = '<h5><label for="locationsChoice">Location:</label></h5>';
    locationOptions += '<select name="locationsChoice" id="locationsChoice" class="form-control">';
    locationOptions += '<option value=""></option>';
    for (let location of locations) {
        locationOptions += '<option value="';
        locationOptions += location.id;
        if (location.comment) {
            locationOptions += '" title="';
            locationOptions += location.comment;
        }
        locationOptions += '">'
        locationOptions += location.description;
        locationOptions += '</option>';
    }
    locationOptions += '</select>';
    elementById("locationSelectionDiv").innerHTML = locationOptions;
}

async function getSelectedLocation(locationId) {
    if (locationId && selectedCharacteristic && selectedCharacteristic.type !== 'EVENT') {
        try {
            selectedLocation = await requestJson(baseUri + "public/api/locations/" + locationId);
        } catch (error) {
            console.error(error);
            selectedLocation = undefined;
        }
    } else {
        selectedLocation = undefined;
    }
}

function buildResultDiv(measurements) {
    let html = '';
    if (measurements === undefined || measurements.length === 0) {
        html += '<h4>No Data Found</h4>';
    } else {
        html += buildResultSection(measurements);
    }

    elementById("resultDiv").innerHTML = html;
}

function buildResultSection(measurements) {
    let resultHtml = '';
    resultHtml += '<h4>Results for ' + selectedCharacteristic.shortDescription + ': ' + selectedCharacteristic.description;
    if (selectedLocation) {
        resultHtml += '<small> Measured at <i>' + selectedLocation.description + '</i> on <i>' + selectedLocation.siteDescription + '</i></small>';
        if (selectedLocation.latitude && selectedLocation.longitude) {
            resultHtml += ' <a href="https://www.google.com/maps?q=';
            resultHtml += selectedLocation.latitude;
            resultHtml += ',';
            resultHtml += selectedLocation.longitude;
            resultHtml += '" target="_blank">';
            resultHtml += '<i class="fa-solid fa-map-location-dot" style="font-size:24px"></i>';
            resultHtml += '</a>';
        }
    }
    resultHtml += '</h4>';
    resultHtml += '<table id="resultTable" class="table table-responsive table-bordered table-striped">';
    resultHtml += buildTableHeader();
    resultHtml += buildTableBody(measurements);
    resultHtml += '</table>';
    return resultHtml
}

function buildChartDiv(measurements) {
    if (chart) {
        chart.destroy();
    }
    if (measurements === undefined || measurements.length === 0) {
        elementById("resultDiv").innerHTML = '<h4>No Data Found</h4>';
    } else {
        let data = [];
        let labels = [];
        for (let measurement of measurements) {
            if (selectedCharacteristic.enableDepth) {
                labels.push(measurement.collectionDate + ' | ' + measurement.depth);
            } else {
                labels.push(measurement.collectionDate);
            }
            if (selectedCharacteristic.type === 'EVENT') {
                data.push(measurement.dayOfYear);
            } else {
                data.push(measurement.value);
            }
        }
        buildChartSection(data, labels);
    }
}

function buildChartSection(data, labels) {
    let label = selectedCharacteristic.shortDescription + ' ' + selectedCharacteristic.description + ' ' + selectedCharacteristic.unitDescription;
    let ctx = document.getElementById('myChart').getContext('2d');
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: label,
                data: data
            }]
        },
        options: {}
    });
}

function buildTableHeader() {
    let tableHeaderHtml = '<thead class="thead-dark"><tr>';
    tableHeaderHtml += '<th>Collection Date</th>';
    if (selectedCharacteristic.enableDepth) {
        tableHeaderHtml += '<th>Depth</th>';
    }
    if (selectedCharacteristic.type !== 'EVENT') {
        tableHeaderHtml += '<th>' + selectedCharacteristic.unitDescription + '</th>';
    }
    tableHeaderHtml += '<th>Comment</th>';
    //tableHeaderHtml += '<th>Reporter</th>';
    tableHeaderHtml += '</tr></thead>';
    return tableHeaderHtml;
}

function buildTableBody(measurements) {
    let tableBodyHtml = '<tbody>';
    for (let measurement of measurements) {
        tableBodyHtml += '<tr>';
        tableBodyHtml += '<td>' + measurement.collectionDate + '</td>';
        if (selectedCharacteristic.enableDepth) {
            tableBodyHtml += '<td>' + measurement.depth + '</td>';
        }
        if (selectedCharacteristic.type !== 'EVENT') {
            tableBodyHtml += '<td>' + measurement.value + '</td>';
        }
        tableBodyHtml += '<td>' + measurement.comment + '</td>';
        tableBodyHtml += '</tr>';
    }
    tableBodyHtml += '</tbody>';

    return tableBodyHtml;
}


