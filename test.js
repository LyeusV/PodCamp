const fetch = require('node-fetch');

async function test() {
    try {
        const res = await fetch('http://localhost:5000/api/user/lyeusv');
        const data = await res.json();
        console.log("Profile Data:", data);
    } catch (e) {
        console.error(e);
    }
}
test();
