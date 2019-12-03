//THIS CODE IS COPIED FROM YOUTUBE DATA API (NODEJS) 


var http = require('http');
var fs = require('fs');
const PORT=8080; 

var async = require('async');
//----------
var readline = require('readline');
var {google} = require('googleapis');
var OAuth2 = google.auth.OAuth2;


var SCOPES = ['https://www.googleapis.com/auth/youtube.readonly'];
var TOKEN_DIR = (process.env.HOME || process.env.HOMEPATH ||
    process.env.USERPROFILE)+ '/credentials/';
var TOKEN_PATH = TOKEN_DIR + 'youtube-nodejs-quickstart.json';

//-----------functions


fs.readFile('./youtube_api.html', function (err, html) {

    if (err) throw err;    

    http.createServer(function(request, response) {  
        response.writeHeader(200, {"Content-Type": "text/html"});  
        response.write(html);  
        response.end();  
    }).listen(PORT);
});

//----------------new_functions

// Load client secrets from a local file.
fs.readFile('client_secret.json', function processClientSecrets(err, content) {
  if (err) {
    console.log('Error loading client secret file: ' + err);
    return;
  }

// Authorize a client with the loaded credentials, then call the YouTube API.
  //authorize(JSON.parse(content), getChannel);
  authorize(JSON.parse(content), getVideo);
  //authorize(JSON.parse(content), Global);
});


/**
 * Create an OAuth2 client with the given credentials, and then execute the
 * given callback function.
 *
 * @param {Object} credentials The authorization client credentials.
 * @param {function} callback The callback to call with the authorized client.
 */
function authorize(credentials, callback) {
var clientSecret = credentials.web.client_secret;
  var clientId = credentials.web.client_id;
  var redirectUrl = credentials.web.redirect_uris[0];
  //var clientSecret = "MT1eLo4InT_VWN4QHD0hHDd2"
  //var clientId = "267129075910-b2t5krjkvv2ajgj7iacfrbrt3tohcglp.apps.googleusercontent.com"
  //var redirectUrl = "http://localhost:8080"
  var oauth2Client = new OAuth2(clientId, clientSecret, redirectUrl);

  // Check if we have previously stored a token.
  fs.readFile(TOKEN_PATH, function(err, token) {
    if (err) {
      getNewToken(oauth2Client, callback);
    } else {
      oauth2Client.credentials = JSON.parse(token);
      callback(oauth2Client);
    }
  });
}


/**
 * Get and store new token after prompting for user authorization, and then
 * execute the given callback with the authorized OAuth2 client.
 *
 * @param {google.auth.OAuth2} oauth2Client The OAuth2 client to get token for.
 * @param {getEventsCallback} callback The callback to call with the authorized
 *     client.
 */
function getNewToken(oauth2Client, callback) {
  var authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES
  });
  console.log('Authorize this app by visiting this url: ', authUrl);
  var rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  rl.question('Enter the code from that page here: ', function(code) {
    rl.close();
    oauth2Client.getToken(code, function(err, token) {
      if (err) {
        console.log('Error while trying to retrieve access token', err);
        return;
      }
      oauth2Client.credentials = token;
      storeToken(token);
      callback(oauth2Client);
    });
  });
}


/**
 * Store token to disk be used in later program executions.
 *
 * @param {Object} token The token to store to disk.
 */
function storeToken(token) {
  try {
    fs.mkdirSync(TOKEN_DIR);
  } catch (err) {
    if (err.code != 'EEXIST') {
      throw err;
    }
  }
  fs.writeFile(TOKEN_PATH, JSON.stringify(token), (err) => {
    if (err) throw err;
    console.log('Token stored to ' + TOKEN_PATH);
  });
}





/**
 * Lists the names and IDs of up to 10 files.
 *
 * @param {google.auth.OAuth2} auth An authorized OAuth2 client.
 * @param {"run the sun"} q
 */

 // initialize the Youtube API library
const youtube = google.youtube({
  version: 'v3',
  //auth: auth,
});




function reverseString(str) {
  // Step 1. Use the split() method to return a new array
  var splitString = str.split(""); // var splitString = "hello".split("");
  // ["h", "e", "l", "l", "o"]

  // Step 2. Use the reverse() method to reverse the new created array
  var reverseArray = splitString.reverse(); // var reverseArray = ["h", "e", "l", "l", "o"].reverse();
  // ["o", "l", "l", "e", "h"]

  // Step 3. Use the join() method to join all elements of the array into a string
  var joinArray = reverseArray.join(""); // var joinArray = ["o", "l", "l", "e", "h"].join("");
  // "olleh"
  
  //Step 4. Return the reversed string
  return joinArray; // "olleh"
}




//song name
//var q = 'my heart will go on';
var q='yesterday'
//var q = 'hello adele';//official exp in channel title but with loop  the best is not 0
//var q = 'perfect ed sheeran'; //official exp in video title
//var q = 'Fly Me To The Moon ' //no customurl + with loop


var best_i=0;
var views=[];

function youtubeList(params){
    return new Promise ((resolve,reject )=> {
        youtube.search.list(params,(err,response)=>{
            if(err) reject(err);
            let data = response.data.items ;
            if(data.length == 0) reject("No video found");
            resolve(data);
        })

    })
}



function youtubeChannel(params){

    return new Promise((resolve,reject) => {
		youtube.channels.list(params,(err,response) => {
			if(err) reject(err);
			let channels = response.data.items ; 
			if(channels.length == 0 ) reject("No Channel found");
			resolve(channels);
		})
	})
}



async function getVideo(auth){
let params={auth: auth,
    part: 'snippet',
    q: q
}
    try{
        let data = await youtubeList(params);
        for(let i=0; i<5;i++){
            let title= data[i].snippet.title.toLowerCase();
            let channel= data[i].snippet.channelId;
            console.log(title)
            if(title.includes("official")||title.includes("vevo")){
                console.log("good_title_vid");
                best_i=i;
                console.log(best_i)
                return best_i;
              }else{
				let channels = await youtubeChannel({
					auth: auth,
					part : 'snippet,contentDetails,statistics',
					id:channel,
				}); 
                let titlech = channels[0].snippet.title.toLowerCase();
                console.log(titlech)
				if(titlech.includes("official") || titlech.includes("vevo")){
                    best_i=i;
                    console.log("good_title_cha");
                    console.log(best_i)
					return best_i ; 
                }
                views.push(parseInt(channels[0].statistics.viewCount));
			}
              console.log(views)
        }
        max = Math.max(...views);
        best_i=views.findIndex(x => x == max);
        console.log(best_i)
        return best_i
        
    }catch(err){
        console.log("error",err);
    }

}
