// Filtro de texto libre (ES / EN / FR), incluida escritura disfrazada tipo "p3rr0".
// "bloqueado": no se envía. "revisar": va a la bandeja Por revisar. "ok": sale en pantalla.
// Si dudas, añade la raíz (sin tildes, en minúscula) a REVISAR, no a BLOQUEAR.

const LEET = { "0":"o","1":"i","2":"z","3":"e","4":"a","5":"s","6":"g","7":"t","8":"b","9":"g","@":"a","$":"s","!":"i","|":"i","€":"e","+":"t","¡":"i","£":"l","ß":"b" };

// Quita tildes, pasa a minúscula y deshace el leetspeak.
export function base(s){
  return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")
    .replace(/[0-9@$!|€+¡£ß]/g,c=>LEET[c]||c);
}
// Clave para agrupar (colegios, nube): sin mayúsculas, tildes ni signos.
export function normKey(s){
  return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9ñ]+/g," ").trim();
}

// Raíces que se bloquean (coinciden al inicio de la palabra). Groserías y ofensas explícitas.
const BLOQUEAR_PREFIJO = [
  // español
  "puta","puto","putic","hijueput","hijodeput","hijaeput","malparid","gonorrea","careverga","caremonda","verga","mierd","culiad","culear","culiar","pirob","perra","zorra","maricon","mamaguev","mamahuev","pendej","imbecil","cabron","follar","pajer","chupamel","comemierd","sudaca","veneco","venecas","machorr","mongolic","retrasad","sidos","negrodemierd","indiodemierd","malnacid","huevon","guevon","pichurri","mondà",
  // inglés
  "fuck","fuk","fck","shit","bitch","cunt","asshole","bastard","slut","whore","faggot","nigg","nigga","retard","motherf","wank","twat","dickhead","cocksuck","pussy","douche","beaner","spic","chink","kike","tranny","dyke","raghead","wetback",
  // francés
  "merde","putain","connard","connass","salope","salaud","encul","nique","niquer","batard","tapette","bougnoul","negre","youpin","bamboul","enfoir","pouffiass","chiennas","fdp","ntm"
];
// Coinciden solo como palabra completa (son cortas o son también palabras normales al inicio de otras).
const BLOQUEAR_EXACTA = ["hp","hpta","gpta","ptm","pd","pede","cul","dick","cock","fag","ass","conne","jodete","coño","marik","maric","mk","nazi","hitler"];
// Dudosas: pueden ser inofensivas o despectivas según el contexto. Van a Por revisar.
const REVISAR_PREFIJO = [
  "marica","chimba","gueva","hueva","idiot","estupid","stupid","tont","bobo","boba","sapo","negr","indio","chino","gringo","judi","jew","musulm","muslim","islam","arab","gay","lesbi","transexual","transgen","travest","homo","maric","gordo","gorda","ugly","fatso","dumb","loser","perdedor","kill","matar","muert","muer","dead","drog","marihuan","weed","porro","sexo","sexy","sexual","porn","polla","couille","bite","chier","foutre","pene","pito","mamon","culo","teta","boob","odio","hate","deteste","racis","vieja","viejo","naco","guiso","ñero","nero","indigen","negro","black","negre","asiat","chinit","mono","simio","monkey","diablo","satan","demon","dios","god","dieu","jesus","alah","allah","religion","bruja","witch","polic","tomb","tombo","guerrill","paraco","farc","eln","uribe","petro","politic"
];
const SITIO = /(https?:|www\.|\.com|\.co\b|@[a-z0-9_]{2,}|\d{6,})/i;

const collapse3 = s=>s.replace(/(.)\1{2,}/g,"$1");      // puuuuta -> puta
const collapse3to2 = s=>s.replace(/(.)\1{2,}/g,"$1$1"); // perrrrra -> perra
const words = s=>s.replace(/[^a-zñ]+/g," ").trim().split(" ").filter(Boolean);
// Une letras sueltas: "p u t a" o "p.u.t.a" -> "puta"
function tokens(s){
  const out=[];
  for(const v of [collapse3(s),collapse3to2(s)]){
    const w=words(v);out.push(...w);
    let run="";for(const x of w){if(x.length===1)run+=x;else{if(run.length>2)out.push(run);run="";}}if(run.length>2)out.push(run);
  }
  return [...new Set(out)];
}
const starts=(t,list)=>list.some(r=>t.startsWith(r));
const SAFE=new Set(["consejo","contar","dickens","assistant","class","passion","gracias","españa","canta","cultura","culto","feliz","fea","sapote","negrita","feos","trans"]);

export function checkText(raw){
  const s=base(raw);
  const toks=tokens(s);
  const squash=collapse3(s.replace(/[^a-zñ]/g,""));
  // bloqueado
  for(const t of toks){
    if(BLOQUEAR_EXACTA.includes(t))return "bloqueado";
    if(!SAFE.has(t)&&starts(t,BLOQUEAR_PREFIJO))return "bloqueado";
  }
  for(const r of ["hijueputa","hijodeputa","malparido","gonorrea","motherfucker","fuck","putain","connard","salope","maricon","nigger","nigga","careverga"])if(squash.includes(r))return "bloqueado";
  // dudoso
  if(SITIO.test(raw))return "revisar";
  for(const t of toks)if(starts(t,REVISAR_PREFIJO)&&!["feliz"].includes(t))return "revisar";
  if(raw.replace(/[^A-ZÁÉÍÓÚÑ]/g,"").length>12&&raw===raw.toUpperCase())return "revisar"; // gritos largos
  return "ok";
}
