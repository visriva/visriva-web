import { VISRIVA_INTRO_SESSION_KEY } from "@/lib/visriva-home-chrome";

/** Runs before paint on home to avoid footer/nav flash ahead of content or intro. */
export function VisrivaIntroBootScript() {
  const key = VISRIVA_INTRO_SESSION_KEY;
  const snippet = `(function(){try{
    var p=location.pathname;
    var home=p==='/'||p==='';
    if(!home)return;
    document.documentElement.classList.add('visriva-home');
    if(/[?&](edit|studio)=/.test(location.search)){
      document.documentElement.classList.add('visriva-chrome-deferred');
      return;
    }
    if(sessionStorage.getItem('${key}')==='1'){
      document.documentElement.classList.add('visriva-chrome-deferred');
      return;
    }
    document.documentElement.classList.add('visriva-intro-pending');
  }catch(e){}})();`;

  return <script dangerouslySetInnerHTML={{ __html: snippet }} />;
}