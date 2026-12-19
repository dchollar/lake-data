appReady(function () {
    hideMessage();
    const endpoint = appBaseUri("page/") + "api/reporters";

    const table = new Tabulator("#tabulatorUser", {
        ajaxURL: endpoint,
        layout: "fitDataTable",
        height: "500px",
        addRowPos: "top",
        placeholder: "No users found",
        ajaxError: showGridError,
        columns: [
            {title: "Id", field: "id", visible: false},
            {title: "First Name", field: "firstName", editor: "input", validator: "required"},
            {title: "Last Name", field: "lastName", editor: "input", validator: "required"},
            {title: "Email Address", field: "emailAddress", minWidth: 220, editor: "input", validator: "required"},
            {title: "User Name", field: "username", editor: "input", validator: "required"},
            {title: "Password", field: "password", width: 120, editor: "input"},
            {title: "Enabled", field: "enabled", hozAlign: "center", formatter: "tickCross", editor: "tickCross"},
            {title: "ROLE REPORTER", field: "roleReporter", hozAlign: "center", formatter: "tickCross", editor: "tickCross"},
            {title: "ROLE DOCUMENT ADMIN", field: "roleDocumentAdmin", hozAlign: "center", formatter: "tickCross", editor: "tickCross"},
            {title: "ROLE SYSTEM ADMIN", field: "roleAdmin", hozAlign: "center", formatter: "tickCross", editor: "tickCross"},
            tabulatorActions(saveRow, deleteRow)
        ]
    });

    elementById("addUser").addEventListener("click", function () {
        table.addRow({
            firstName: "", lastName: "", emailAddress: "", username: "", password: "",
            enabled: true, roleReporter: false, roleDocumentAdmin: false, roleAdmin: false
        }, true);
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
