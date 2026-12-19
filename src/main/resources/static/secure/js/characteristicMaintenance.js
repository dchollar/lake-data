appReady(async function () {
    hideMessage();
    const baseUri = appBaseUri("page/");
    try {
        const characteristicTypes = await requestJson(baseUri + "api/characteristicTypes");
        const types = selectValues(characteristicTypes);

        const table = new Tabulator("#tabulatorCharacteristic", {
            ajaxURL: baseUri + "api/characteristics",
            ajaxConfig: "GET",
            layout: "fitColumns",
            height: "500px",
            addRowPos: "top",
            placeholder: "No characteristics found",
            columns: [
                {title: "Id", field: "id", visible: false},
                {title: "Units", field: "unitDescription", width: 100, editor: "input", validator: "required"},
                {title: "Description", field: "description", minWidth: 300, editor: "input", validator: "required"},
                {title: "Symbol", field: "shortDescription", width: 100, editor: "input", validator: "required"},
                {title: "Depth Profile", field: "enableDepth", width: 120, hozAlign: "center", formatter: "tickCross", editor: "tickCross"},
                {title: "Type", field: "type", width: 120, editor: "select", editorParams: {values: types}, validator: "required"},
                tabulatorActions(saveRow, deleteRow)
            ],
            ajaxError: showGridError
        });

        elementById("addCharacteristic").addEventListener("click", function () {
            table.addRow({
                unitDescription: "",
                description: "",
                shortDescription: "",
                enableDepth: false,
                type: ""
            }, true);
        });

        async function saveRow(row) {
            const data = row.getData();
            const method = data.id ? "PUT" : "POST";
            const url = data.id ? baseUri + "api/characteristics/" + data.id : baseUri + "api/characteristics";
            try {
                const saved = await requestJson(url, jsonOptions(method, data));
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
                await requestJson(baseUri + "api/characteristics/" + data.id, {method: "DELETE"});
                hideMessage();
                await row.delete();
            } catch (error) {
                showRequestError(error);
            }
        }
    } catch (error) {
        showRequestError(error);
    }
});
