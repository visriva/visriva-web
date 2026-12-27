/** Runs before paint on home — sage splash on every load (except builder URLs). */
export function VisrivaIntroBootScript() {
  const snippet = `(function(){try{
    var p=location.pathname;
    if(p!=='/'&&p!=='')return;
    document.documentElement.classList.add('visriva-home');
    if(/[?&](edit|studio)=/.test(location.search)){
      document.documentElement.classList.add('visriva-chrome-deferred');
      return;
    }
    document.documentElement.classList.add('visriva-intro-pending');
  }catch(e){}})();`;

  return <script dangerouslySetInnerHTML={{ __html: snippet }} />;
}