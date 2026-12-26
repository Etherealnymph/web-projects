import MarkdownIt from 'markdown-it';
import DOMPurify from 'dompurify';
const md=new MarkdownIt({html:false,breaks:true,linkify:false});
md.disable('image');
export function clean(text){
  return DOMPurify.sanitize(md.render(text),{
    ALLOWED_TAGS:['p','br','b','strong','em','a','code','pre','blockquote','hr','ol','li','ul','h1','h2','h3','h4','h5','h6','s','table','tr','th','td','tbody','thead'],
    ALLOWED_ATTR:['href','title'],ALLOWED_URI_REGEXP:/^https?:\/\//i
  });
}
