/** Brief desktop-only splash. Smaller screens and reduced-motion users see the page immediately. */
export function VisrivaIntroBootScript({ enabled = true }: { enabled?: boolean }) {
  const snippet = `(function(){try{
    var p=location.pathname;
    if(p!=='/'&&p!=='')return;
    document.documentElement.classList.add('visriva-home');
    if(/[?&](edit|studio)=/.test(location.search)){
      document.documentElement.classList.add('visriva-chrome-deferred');
      return;
    }
    var introOn=${enabled ? "true" : "false"};
    if(!introOn||!window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)').matches)return;
    document.documentElement.classList.add('visriva-intro-pending');
    // Never leave the page hidden while waiting for hydration.
    setTimeout(function(){
      document.documentElement.classList.remove('visriva-intro-pending');
      document.documentElement.classList.add('visriva-page-ready');
    },1000);
  }catch(e){}})();`;

  return <script dangerouslySetInnerHTML={{ __html: snippet }} />;
}