export const RUBRIC=[['Appearance','appearance',[1,2,3,4,5]],['Texture','texture',[1,2,3,4,5]],['Uniformity','uniformity',[1,2,3,4,5]],['Taste','taste',[1,2,3,4,5]],['Originality','originality',[1,2,3,5,7]]];
export const MAX_SCORE=27;
export const validScore=s=>RUBRIC.every(([,k,allowed])=>allowed.includes(s[k]));
export const total=s=>RUBRIC.reduce((n,[,k])=>n+(s[k]||0),0);
export function csvCell(value){let v=String(value??''); if(/^[\s]*[=+\-@]|^[\t\r\n]/.test(v))v="'"+v;return '"'+v.replaceAll('"','""')+'"';}
