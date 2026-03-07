import fs from 'fs';
const url = 'https://sub.example.com/api/clash/subscribe?filename=mmw.yaml&t=clash&token=00000000-0000-4000-8000-000000000000';

async function testFetch() {
  const res = await fetch(url, { headers: { 'User-Agent': 'v2rayN/7.23' }});
  const text = await res.text();
  console.log(`Status: ${res.status}`);
  console.log("Response preview:");
  console.log(text.substring(0, 500));
}
testFetch();
