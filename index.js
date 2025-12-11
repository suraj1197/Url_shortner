require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();


const dns = require('dns');
const urlparser = require('url');

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

//to store urls in memory
let urls=[];

// Your first API endpoint
app.post('/api/shorturl', function(req, res) {
  console.log(req.body);
  //get hostname from url
  const url= req.body.url;
  let hostname;
  //parse url to get hostname
  try{
    hostname = urlparser.parse(url).hostname;
  }
  catch(err){
    return res.json({ error: 'invalid url' });
  }
  //validate if hostname is correct
  if(!hostname){
    return res.json({ error: 'invalid url' });
  }
  //validate hostname using dns lookup
  dns.lookup(hostname,(err,address)=>{
    if(err){
      return res.json({ error: 'invalid url' });
    }
  
  })
  // You can add URL validation and shortening logic here
  const short = urls.length+1;
  urls.push({original_url:url,short_url:short})
  res.json({ original_url: url, short_url: short });
}
);

app.get('/api/shorturl/:short_url', function(req, res) {
  const shortUrl = req.params.short_url;
  console.log(shortUrl);
  const urlEntry = urls.find(entry=> entry.short_url == shortUrl)
  if(!urlEntry){
    return res.json({ error: 'No short URL found for the given input' });
  }
  else{
    return res.redirect(urlEntry.original_url);
  }
  });

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
