let siteId;
let characteristicId;
let selectedCharacteristic;
const baseUri = appBaseUri("page/");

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
            if (selectedCharacteristic && siteId) {
                getLocations();
                buildValueDiv();
                buildDepthDiv();
            } else {
                elementById("locationSelectionDiv").innerHTML = "";
            }
        } catch (error) {
            console.error(error);
            elementById("locationSelectionDiv").innerHTML = "";
        }
    });

    elementById("submitButton").addEventListener("click", async function () {
        hideMessage();
        if (siteId && characteristicId) {
            let data = buildSubmitData();
            try {
                await requestJson(baseUri + "api/measurements", jsonOptions("POST", data));
                alert("Your data has been saved.");
                window.location = "dataEntry";
            } catch (error) {
                showMessage("There was an issue saving your data. Check your submission. " + error.message);
            }
        }
    });
});

function buildSubmitData() {
    let value;
    let locationId;
    if (selectedCharacteristic.type !== 'EVENT') {
        value = elementById("valueField").value;
        locationId = elementById("locationsChoice").value;
    }
    let depth;
    if (selectedCharacteristic.enableDepth) {
        depth = elementById("depthField").value;
    }
    return {
        "collectionDate": elementById("collectionDateField").value,
        "value": value,
        "depth": depth,
        "comment": elementById("commentField").value,
        "locationId": locationId,
        "siteId": siteId,
        "characteristicId": characteristicId,
        "fundingSourceId": elementById("fundingSourceChoice").value,
    };
}

async function getCharacteristics() {
    if (siteId) {
        try {
            buildCharacteristicsChoice(await requestJson(baseUri + "api/characteristics?siteId=" + siteId));
        } catch (error) {
            console.error(error);
        }
    } else {
        document.getElementById('characteristicsChoice').innerHTML = '';
    }
}

function buildCharacteristicsChoice(characteristics) {
    let options = '<option value=""></option>';
    for (let characteristic of characteristics) {
        options += '<option value="' + characteristic.id + '">' + characteristic.description + '</option>';
    }
    document.getElementById('characteristicsChoice').innerHTML = options;
}

async function getLocations() {
    if (siteId && selectedCharacteristic && selectedCharacteristic.type !== 'EVENT') {
        try {
            buildLocationsChoice(await requestJson(baseUri + "public/api/sites/" + siteId + "/locations?characteristicId=" + characteristicId));
        } catch (error) {
            console.error(error);
        }
    } else {
        elementById("locationSelectionDiv").innerHTML = "";
    }
}

function buildLocationsChoice(locations) {
    let locationOptions = '<label for="locationsChoice"><h5>Location:</h5></label>';
    locationOptions += '<select name="locationsChoice" id="locationsChoice" class="form-control">';
    locationOptions += '<option value=""></option>';
    for (let location of locations) {
        locationOptions += '<option value="';
        locationOptions += location.id;
        if (location.comment) {
            locationOptions += '" title="';
            locationOptions += location.comment;
        }
        locationOptions += '">';
        locationOptions += location.description;
        locationOptions += '</option>';
    }
    locationOptions += '</select>';
    elementById("locationSelectionDiv").innerHTML = locationOptions;
}

function buildValueDiv() {
    let divHtml = '';
    if (selectedCharacteristic.type !== 'EVENT') {
        divHtml = '<div class="col-sm-12">';
        divHtml += '<label for="valueField"><b>Actual Measurement Value for ';
        divHtml += selectedCharacteristic.shortDescription;
        divHtml += ' in ' + selectedCharacteristic.unitDescription + ':';
        divHtml += '</b></label>';
        divHtml += '<input id="valueField" type="number" required class="form-control">';
        divHtml += '</div>';
    }
    elementById("valueDiv").innerHTML = divHtml;
}

function buildDepthDiv() {
    let divHtml = '';
    if (selectedCharacteristic.enableDepth) {
        divHtml = '<div class="col-sm-12">';
        divHtml += '<label for="depthField"><b>Depth of Measurement in feet:</b></label>';
        divHtml += '<input id="depthField" type="number" required  class="form-control">';
        divHtml += '</div>';
    }
    elementById("depthDiv").innerHTML = divHtml;
}