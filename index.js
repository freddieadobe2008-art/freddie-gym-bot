const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

const TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_ID = process.env.PHONE_NUMBER_ID;
const VERIFY = process.env.VERIFY_TOKEN || 'freddie123';

app.get('/webhook', (req,res)=>{
  if(req.query['hub.verify_token']===VERIFY){
    return res.send(req.query['hub.challenge']);
  }
  res.sendStatus(403);
});

app.post('/webhook', async (req,res)=>{
  try{
    const msg = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if(msg && msg.type==='text'){
      const from = msg.from;
      const text = msg.text.body.toLowerCase();
      let reply = "Vanakkam! Welcome to FREDDIE GYM, Viswanatheperi. Monthly Rs.800, Yearly Rs.7000. Timings: Morning 5-10, Evening 4-10. Please visit us!";

      if(text.includes('price') || text.includes('fees') || text.includes('cost')) reply = "Monthly Rs.800, Yearly Rs.7000. We have an offer available. Please visit the gym.";
      if(text.includes('time') || text.includes('timing') || text.includes('open')) reply = "We are open Morning 5-10 and Evening 4-10.";
      if(text.includes('hi') || text.includes('hello') || text.includes('vanakkam')) reply = "Vanakkam! Welcome to FREDDIE GYM. How may I help you? Do you need Price or Timings?";

      await axios.post(`https://graph.facebook.com/v21.0/${PHONE_ID}/messages`, {
        messaging_product: "whatsapp",
        to: from,
        text: { body: reply }
      }, { headers: { Authorization: `Bearer ${TOKEN}` } });
    }
    res.sendStatus(200);
  }catch(e){ console.log(e.message); res.sendStatus(200); }
});

app.get('/', (req,res)=>res.send('FREDDIE GYM Bot Running'));
app.listen(process.env.PORT || 3000);
