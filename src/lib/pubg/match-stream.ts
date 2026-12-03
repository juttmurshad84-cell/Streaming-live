import "server-only";

// Public channel metadata only. Media plays through the Twitch player.
export async function matchStream(slug:string){
  const match=/^(red|green)-day-([12])$/.exec(slug);
  if (!match) return null;
  const isMatch=(title:string)=> /2026/.test(title) && /pmgc|pubg mobile global championship/i.test(title)
    && new RegExp("group[\\s_-]*"+match[1]+"[\\s|·:_-]*day[\\s_-]*"+match[2]+"\\b","i").test(title);
  try {
    const response=await fetch("https://gql.twitch.tv/gql",{method:"POST",headers:{"Content-Type":"application/json","Client-ID":"kimne78kx3ncx6brgo4mv6wki5h1ko"},body:JSON.stringify({query:'{user(login:"pubgmobileesports"){stream{title} videos(first:100,type:ARCHIVE){edges{node{id title}}}}}'}),next:{revalidate:60},signal:AbortSignal.timeout(6000)});
    if(!response.ok) return null;
    const {data}=await response.json();
    const user=data?.user;
    if(isMatch(user?.stream?.title || "")) return {channel:"pubgmobileesports"};
    const replay=user?.videos?.edges?.find((e:{node?:{id:string;title:string}})=>e.node && /^\d+$/.test(e.node.id) && isMatch(e.node.title));
    return replay ? {video:String(replay.node.id)} : null;
  } catch {return null;}
}
