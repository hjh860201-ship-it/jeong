// all public content as JSON on stdout
const C=require('./content.js');const D=C.load('drills');
process.stdout.write(JSON.stringify({T:C.tests(),PH:C.load('photos'),D,ST:C.load('study'),SYS:C.load('sys')}));
