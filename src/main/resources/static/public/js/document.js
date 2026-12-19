const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const baseUri = appBaseUri("public/");
let siteId;
let site;

appReady(function () {
    // when the site changes go and get the document details for that site
    // based on the document details build the page based on the path of the document.

    elementById("sitesChoice").addEventListener("change", function () {
        hideMessage();
        siteId = this.value;
        findDocuments();
    });

    elementById("submitButton").addEventListener("click", function () {
        hideMessage();
        findDocuments();

    });
});

async function findDocuments() {
    if (siteId) {
        let searchWord = elementById("searchPhrase").value;
        let category = elementById("categoryPhrase").value;
        let url = baseUri + "public/api/sites/" + siteId + "/documents?timezone=" + timezone;
        if (searchWord) {
            url += "&searchWord=" + searchWord;
        }
        if (category) {
            url += "&category=" + category;
        }
        await getSite();
        await getDocuments(url);
    } else {
        elementById("documentDiv").innerHTML = "";
    }
}

async function getSite() {
    try {
        site = await requestJson(baseUri + "public/api/sites/" + siteId);
    } catch (error) {
        showRequestError(error);
    }
}

async function getDocuments(url) {
    try {
        buildResultDiv(await requestJson(url));
    } catch (error) {
        showRequestError(error);
    }
}

function buildResultDiv(documents) {

    let html = '';
    if (documents === undefined || documents.length === 0) {
        html += '<h4>No Documents Found</h4>';
    } else {
        html += '<h2>' + site.description + ' Record Archive</h2>';
        html += '<h6><i> Number of Documents retrieved: ';
        html += documents.length;
        html += '</i></h6>'
        html += '<div id="accordion"><div class="panel list-group"><ul>';

        let previousHeaders;
        let openDepth = 0;
        let counter = 0;

        for (let document of documents) {

            let headerCount = 0;
            let headers = document.path.split('/')

            for (let header of headers) {
                counter++;
                // determine if a header needs to be written or closed
                if (!previousHeaders || previousHeaders.length <= headerCount || previousHeaders[headerCount] !== header) {

                    let nextHeaderCount = headerCount + 1;
                    // close any headers
                    if (previousHeaders && openDepth >= nextHeaderCount) {
                        while (openDepth >= nextHeaderCount) {
                            html += '</ul></div></li>';
                            openDepth--;
                        }
                    }

                    // write out the header
                    let headerStyle = 4 + headerCount;
                    let divName = 'a_' + header.replace(/\s+/g, '') + counter + '_div';
                    html += '<li class="list-group-item">';
                    html += '<a href="#' + divName + '" data-bs-parent="#accordion" data-bs-toggle="collapse">';
                    html += '<h' + headerStyle + '>' + header + '</h' + headerStyle + '>';
                    html += '</a>';
                    html += '<div class="collapse list-group-flush" id="' + divName + '">';
                    html += '<ul>';

                    openDepth++;
                }
                headerCount++;
            }

            //------------------------------------

            html += '<li class="list-group-item list-group-item-primary">';
            html += '<a href="';
            html += baseUri;
            html += 'public/api/documents/';
            html += document.id;
            html += '/document" target="_blank">';
            html += document.title;
            html += ' (';
            html += document.fileSize;
            html += ' KB)';
            html += '</a>';
            html += '</li>';

            previousHeaders = headers;
        }

        html += '</ul></div></div>';
    }

    elementById("documentDiv").innerHTML = html;
}
