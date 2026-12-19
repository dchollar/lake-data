appReady(function () {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const baseUri = location.href.substring(0, location.href.indexOf('page/'));

    new Tabulator("#tabulatorAudit", {
        ajaxURL: baseUri + "api/audits",
        ajaxParams: {timezone: timezone},
        ajaxConfig: "GET",
        layout: "fitColumns",
        height: "600px",
        pagination: true,
        paginationSize: 15,
        paginationSizeSelector: [15, 30, 50, 100],
        placeholder: "No audit records found",
        ajaxError: showGridError,
        columns: [
            {title: "Id", field: "id", visible: false},
            {title: "Time", field: "created", width: 160, headerFilter: "input"},
            {title: "HTTP Method", field: "httpMethod", width: 120, headerFilter: "input"},
            {title: "End Point", field: "endpoint", minWidth: 200, headerFilter: "input"},
            {title: "Controller", field: "controller", minWidth: 150, headerFilter: "input"},
            {title: "Reporter Name", field: "reporterName", minWidth: 150, headerFilter: "input"}
        ],
        ajaxResponse: function (url, params, response) {
            return response;
        }
    });
});
