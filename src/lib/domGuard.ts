// Translation-proof pages (runs before React starts).
//
// Browser translators (Google Translate in Chrome, on phones too) replace the page's text with
// their own <font> elements. When React later removes or moves a piece of text the translator
// already replaced, the browser throws (removeChild / insertBefore "is not a child of this node")
// and the whole page goes to "This page couldn't load". Known React issue:
// https://github.com/facebook/react/issues/11538
//
// This guard makes those two calls tolerant: removing a node that has already left its parent is
// a no-op, and inserting before a node that has left goes to the end instead. Nothing else changes,
// and translation keeps working.
export const domGuardScript = `(function(){try{
if(typeof Node!=="function"||!Node.prototype||Node.prototype.__tossGuard)return;
var rc=Node.prototype.removeChild,ib=Node.prototype.insertBefore;
Node.prototype.removeChild=function(c){if(c&&c.parentNode!==this){return c;}return rc.apply(this,arguments);};
Node.prototype.insertBefore=function(n,r){if(r&&r.parentNode!==this){return ib.call(this,n,null);}return ib.apply(this,arguments);};
Node.prototype.__tossGuard=true;
}catch(e){}})();`;
