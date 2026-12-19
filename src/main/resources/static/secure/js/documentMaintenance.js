appReady(function () {
    hideMessage();
    const baseUri = appBaseUri("page/");
    const endpoint = baseUri + "api/documents";
    const timezone = encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone);
    const sites = selectValues(JSON.parse(elementById("siteOptions").value));

    const table = new Tabulator("#tabulatorDocument", {
        ajaxURL: endpoint + "?timezone=" + timezone,
        layout: "fitColumns",
        height: "500px",
        addRowPos: "top",
        placeholder: "No documents found",
        ajaxError: showGridError,
        columns: [
            {title: "Id", field: "id", visible: false},
            {title: "Site", field: "siteId", width: 130, editor: "select", editorParams: {values: sites}, formatter: "lookup", formatterParams: sites, validator: "required"},
            {title: "Path", field: "path", editor: "input", validator: "required"},
            {title: "Title", field: "title", editor: "input", validator: "required"},
            {
                title: "Document",
                field: "file",
                width: 180,
                hozAlign: "center",
                formatter: function (cell) {
                    const row = cell.getRow().getData();
                    const file = cell.getValue();
                    if (file) {
                        return file.name;
                    }
                    return row.fileSize ? "(" + row.fileSize + " KB)" : "Choose file";
                },
                editor: fileEditor
            },
            {title: "Last Changed", field: "lastUpdated", width: 140},
            tabulatorActions(saveRow, deleteRow)
        ]
    });

    elementById("addDocument").addEventListener("click", function () {
        table.addRow({siteId: "", path: "", title: "", file: null, fileSize: 0}, true);
    });

    function fileEditor(cell, onRendered, success, cancel) {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "application/pdf,.pdf";
        input.addEventListener("change", function () {
            success(input.files[0] || null);
        });
        onRendered(function () {
            input.focus();
        });
        return input;
    }

    function buildFormData(data) {
        const formData = new FormData();
        if (data.id) {
            formData.append("id", data.id);
        }
        formData.append("siteId", data.siteId);
        formData.append("path", data.path);
        formData.append("title", data.title);
        if (data.file instanceof File) {
            formData.append("document", data.file);
        }
        return formData;
    }

    async function saveRow(row) {
        const data = row.getData();
        if (!data.id && !(data.file instanceof File)) {
            showMessage("Choose a document before saving.");
            return;
        }
        try {
            const isUpdate = Boolean(data.id);
            const saved = await requestJson(
                (isUpdate ? endpoint + "/" + data.id : endpoint) + "?timezone=" + timezone,
                {method: isUpdate ? "PUT" : "POST", body: buildFormData(data)}
            );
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
