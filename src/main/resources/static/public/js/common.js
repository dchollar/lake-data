function appBaseUri(segment) {
    return location.href.substring(0, location.href.indexOf(segment));
}

function appReady(callback) {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", callback);
    } else {
        callback();
    }
}

function elementById(id) {
    return document.getElementById(id);
}

function hideMessage(prefix = "") {
    const message = elementById("message");
    if (message) {
        message.textContent = prefix;
        message.style.display = "none";
    }
}

function showMessage(text) {
    const message = elementById("message");
    if (message) {
        message.textContent = text;
        message.style.display = "";
    }
}

async function requestJson(url, options = {}) {
    const response = await fetch(url, options);
    const text = await response.text();
    let data;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = null;
        }
    }

    if (!response.ok) {
        const error = new Error((data && data.errorMessage) || response.statusText || "Request failed");
        error.response = response;
        error.data = data;
        throw error;
    }

    return data;
}

function jsonOptions(method, data) {
    return {
        method: method,
        headers: {"Content-Type": "application/json; charset=UTF-8"},
        body: JSON.stringify(data)
    };
}

function selectValues(items) {
    const values = {"": ""};
    items.forEach(function (item) {
        if (item.id !== -1 && item.id !== "-1") {
            values[item.id] = item.name;
        }
    });
    return values;
}

function showRequestError(error, prefix = "There was an issue with your request. ") {
    showMessage(prefix + (error.message || "Unknown error"));
}

function showGridError(xhr) {
    showMessage("There was an issue loading the grid. " + (xhr.statusText || "Request failed"));
}

function tabulatorActions(saveRow, deleteRow) {
    return {
        title: "Actions",
        width: 140,
        hozAlign: "center",
        headerSort: false,
        formatter: function () {
            return '<button class="btn btn-sm btn-primary me-1 tabulator-save" type="button">Save</button>' +
                '<button class="btn btn-sm btn-danger tabulator-delete" type="button">Delete</button>';
        },
        cellClick: function (event, cell) {
            if (event.target.classList.contains("tabulator-save")) {
                const validation = cell.getRow().validate();
                if (validation === true) {
                    saveRow(cell.getRow());
                } else {
                    showMessage("Correct the highlighted fields before saving.");
                }
            } else if (event.target.classList.contains("tabulator-delete")) {
                if (!cell.getRow().getData().id || window.confirm("Permanently delete this row?")) {
                    deleteRow(cell.getRow());
                }
            }
        }
    };
}

