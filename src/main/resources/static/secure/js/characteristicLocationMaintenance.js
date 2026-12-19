appReady(function () {
    hideMessage();
    const baseUri = appBaseUri("page/");
    const endpoint = baseUri + "api/characteristicLocations";
    const sites = selectValues(JSON.parse(elementById("siteOptions").value));
    const locations = selectValues(JSON.parse(elementById("locationOptions").value));
    const characteristics = selectValues(JSON.parse(elementById("characteristicOptions").value));

    const table = new Tabulator("#tabulatorCharacteristicLocation", {
        ajaxURL: endpoint,
        layout: "fitColumns",
        height: "500px",
        addRowPos: "top",
        placeholder: "No characteristic locations found",
        ajaxError: showGridError,
        columns: [
            {title: "Id", field: "id", visible: false},
            {title: "Site", field: "siteId", formatter: "lookup", formatterParams: sites, editable: isNewRow, editor: "select", editorParams: {values: sites}, validator: "required"},
            {title: "Location", field: "locationId", formatter: "lookup", formatterParams: locations, editable: isNewRow, editor: "select", editorParams: {values: locations}, validator: "required"},
            {title: "Characteristic", field: "characteristicId", formatter: "lookup", formatterParams: characteristics, editable: isNewRow, editor: "select", editorParams: {values: characteristics}, validator: "required"},
            {
                title: "Actions",
                width: 140,
                hozAlign: "center",
                headerSort: false,
                formatter: function (cell) {
                    const save = cell.getRow().getData().id ? "" : '<button class="btn btn-sm btn-primary me-1 tabulator-save" type="button">Save</button>';
                    return save + '<button class="btn btn-sm btn-danger tabulator-delete" type="button">Delete</button>';
                },
                cellClick: function (event, cell) {
                    if (event.target.classList.contains("tabulator-save")) {
                        if (cell.getRow().validate() === true) {
                            saveRow(cell.getRow());
                        } else {
                            showMessage("Correct the highlighted fields before saving.");
                        }
                    } else if (event.target.classList.contains("tabulator-delete")) {
                        if (!cell.getRow().getData().id || window.confirm("Permanently delete this relationship?")) {
                            deleteRow(cell.getRow());
                        }
                    }
                }
            }
        ]
    });

    elementById("addCharacteristicLocation").addEventListener("click", function () {
        table.addRow({siteId: "", locationId: "", characteristicId: ""}, true);
    });

    function isNewRow(cell) {
        return !cell.getRow().getData().id;
    }

    async function saveRow(row) {
        const data = row.getData();
        if (data.id) {
            return;
        }
        try {
            const saved = await requestJson(endpoint, jsonOptions("POST", data));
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
