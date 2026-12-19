appReady(function () {
    hideMessage();
    const baseUri = appBaseUri("page/");
    const endpoint = baseUri + "api/fundingSources";

    const table = new Tabulator("#tabulatorFundingSource", {
        ajaxURL: baseUri + "public/api/fundingSources",
        layout: "fitColumns",
        height: "500px",
        addRowPos: "top",
        placeholder: "No funding sources found",
        ajaxError: showGridError,
        columns: [
            {title: "Id", field: "id", visible: false},
            {title: "Name", field: "name", width: 140, editor: "input", validator: "required"},
            {title: "Description", field: "description", minWidth: 250, editor: "input", validator: "required"},
            {title: "Start Date", field: "startDate", width: 130, editor: "input", validator: "required"},
            {title: "End Date", field: "endDate", width: 130, editor: "input", validator: "required"},
            tabulatorActions(saveRow, deleteRow)
        ]
    });

    elementById("addFundingSource").addEventListener("click", function () {
        table.addRow({name: "", description: "", startDate: "", endDate: ""}, true);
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
