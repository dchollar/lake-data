appReady(function () {
    hideMessage();
    const baseUri = appBaseUri("page/");
    const endpoint = baseUri + "api/locations";
    const sites = selectValues(JSON.parse(elementById("siteOptions").value));

    const table = new Tabulator("#tabulatorLocation", {
        ajaxURL: endpoint,
        layout: "fitColumns",
        height: "500px",
        addRowPos: "top",
        placeholder: "No locations found",
        ajaxError: showGridError,
        columns: [
            {title: "Id", field: "id", visible: false},
            {title: "Site", field: "siteId", width: 160, editor: "select", editorParams: {values: sites}, validator: "required"},
            {title: "Description", field: "description", minWidth: 180, editor: "input", validator: "required"},
            {title: "Comment", field: "comment", minWidth: 220, editor: "input"},
            {title: "Latitude", field: "latitude", width: 150, editor: "number"},
            {title: "Longitude", field: "longitude", width: 150, editor: "number"},
            tabulatorActions(saveRow, deleteRow)
        ]
    });

    elementById("addLocation").addEventListener("click", function () {
        table.addRow({siteId: "", description: "", comment: "", latitude: null, longitude: null}, true);
    });

    async function saveRow(row) {
        const data = row.getData();
        try {
            const saved = await requestJson(data.id ? endpoint + "/" + data.id : endpoint,
                jsonOptions(data.id ? "PUT" : "POST", data));
            hideMessage();
            row.update(saved);
        } catch (error) {
            showRequestError(error);
        }
    }

    async function deleteRow(row) {
        const data = row.getData();
        if (!data.id) {
            await row.delete();
            return;
        }
        try {
            await requestJson(endpoint + "/" + data.id, {method: "DELETE"});
            hideMessage();
            await row.delete();
        } catch (error) {
            showRequestError(error);
        }
    }
});
