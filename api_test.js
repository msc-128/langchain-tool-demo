const searchUrl = "https://en.wikipedia.org/w/rest.php/v1/search/page"
const headers = {'User-Agent': 'langchain-tool-test/1.0 (msnappco@ucsc.edu)'}
const search_query = 'Video games'

const searchParams = new URLSearchParams({
    q: search_query,
    limit: 1,
})
const url = `${searchUrl}?${searchParams.toString()}`
fetch(url, {
    method: 'GET',
    headers: headers,
})
.then(response => response.json())
.then(data => {
    const pageKey = data.pages[0]['key'];
    const pageUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${pageKey}`;
    return fetch(pageUrl, {
        method: 'GET',
        headers: headers,
    })
})
.then(response => response.json())
.then(data => console.log(data['extract']));