appReady(function () {
    hideMessage();
    const endpoint = appBaseUri("page/") + "api/measurements";
    const characteristics = selectValues(JSON.parse(elementById("characteristicOptions").value));
    const locations = selectValues(JSON.parse(elementById("locationOptions").value));
    const sites = selectValues(JSON.parse(elementById("siteOptions").value));
    const fundingSources = selectValues(JSON.parse(elementById("fundingSourceOptions").value));

    new Tabulator("#tabulatorMeasurement", {
        ajaxURL: endpoint,
        layout: "fitDataTable",
        height: "600px",
        pagination: true,
        paginationSize: 15,
        paginationSizeSelector: [15, 30, 50, 100],
        placeholder: "No measurements found",
        ajaxError: showGridError,
        columns: [
            {title: "Id", field: "id", visible: false},
            {title: "Type", field: "characteristicType", visible: false},
            {title: "Site", field: "siteId", width: 150, formatter: "lookup", formatterParams: sites, headerFilter: "select", headerFilterParams: {values: sites}},
            {title: "Location", field: "locationId", width: 150, formatter: "lookup", formatterParams: locations, headerFilter: "select", headerFilterParams: {values: locations}},
            {title: "Characteristic", field: "characteristicId", width: 160, formatter: "lookup", formatterParams: characteristics, headerFilter: "select", headerFilterParams: {values: characteristics}},
            {title: "Funding", field: "fundingSourceId", width: 130, editor: "select", editorParams: {values: fundingSources}, formatter: "lookup", formatterParams: fundingSources, headerFilter: "select", headerFilterParams: {values: fundingSources}},
            {title: "Collection Date", field: "collectionDate", width: 130, editor: "input", validator: "required", headerFilter: "input"},
            {title: "Depth", field: "depth", width: 80, editor: "number"},
            {title: "Value", field: "value", width: 80, editor: "number"},
            {title: "Comment", field: "comment", minWidth: 180, editor: "input"},
            {title: "Created By", field: "createdByName", width: 130, headerFilter: "input"},
            {title: "Modified By", field: "modifiedByName", width: 130, headerFilter: "input"},
            tabulatorActions(saveRow, deleteRow)
        ]
    });

    async function saveRow(row) {
        const data = row.getData();
        try {
            const saved = await requestJson(endpoint + "/" + data.id, jsonOptions("PUT", data));
            hideMessage();
            row.update(saved);
        } catch (error) {
            showRequestError(error);
        }
    }

    async function deleteRow(row) {
        const data = row.getData();
        try {
            await requestJson(endpoint + "/" + data.id + "?characteristicType=" + encodeURIComponent(data.characteristicType), {method: "DELETE"});
            hideMessage();
            await row.delete();
        } catch (error) {
            showRequestError(error);
        }
    }
});
