/** Runs before paint on home to avoid footer/nav flash ahead of the intro splash. */
export function VisrivaIntroBootScript() {
  const snippet = `(function(){try{
    var p=location.pathname;
    if(p==='/'||p==='')document.documentElement.classList.add('visriva-home');
    if(p!=='/'&&p!=='')return;
    if(/[?&](edit|studio)=/.test(location.search))return;
    if(sessionStorage.getItem('visriva-intro-v2')==='1')return;
    document.documentElement.classList.add('visriva-intro-pending');
  }catch(e){}})();`;

  return <script dangerouslySetInnerHTML={{ __html: snippet }} />;
}

export function clearVisrivaIntroPending() {
  if (typeof document === "undefined") return;
  document.documentElement.classList.remove("visriva-intro-pending");
}