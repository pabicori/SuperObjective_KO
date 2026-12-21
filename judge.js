// Modified 2026-12-21. AGPL-3.0
export function recent(chat,count,limit) {
    const lines = [];
    for (let i=chat.length-1; i>=0 && lines.length<count; i--) {
        const m=chat[i];
        if (!m?.mes || m.is_system) continue;
        const body=String(m.mes).replace(/<think\b[^>]*>[\s\S]*?(?:<\/think>|$)/gi,'').trim();
        if (body) lines.unshift((m.name || (m.is_user?'User':'AI'))+': '+body);
    }
    return Array.from(lines.join('\n')).slice(-limit).join('');
}
export function passed(score, threshold) {
    if (!Number.isFinite(score) || score<0 || score>1) throw Error('잘못된 Jev 응답');
    return score >= threshold/100;
}
export async function jev(key, model, state, task) {
    if (!key) throw Error('Jev API 키를 입력해 주세요.');
    const response = await fetch('https://api.typesafe.ai/v1/systemone',{
        method:'POST', redirect:'error', credentials:'omit', signal:AbortSignal.timeout(20000),
        headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
        body:JSON.stringify({model,state,questions:{done:{type:'noul',
            instructions:'Does the dialogue establish that this task has already occurred, beyond mere plans or speculation? '+task}}})
    });
    if (!response.ok) throw Error('Jev HTTP '+response.status);
    const answer=(await response.json()).answers?.done;
    if (answer?.type!=='noul') throw Error('Jev 응답 형식 오류');
    return answer.noul;
}
