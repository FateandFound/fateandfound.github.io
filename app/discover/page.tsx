import type { Metadata } from "next";
export const metadata: Metadata = { title: "Discover", description: "Explore the world of Fate & Found." };
const links = [
  { number:"01", title:"The Lookbook", detail:"Explore styled outfits, saved inspiration and the Fate & Found archive.", href:"/style-archive/", label:"Explore the lookbook" },
  { number:"02", title:"Meet the Founder", detail:"Learn about the person behind Fate & Found and the story behind the business.", href:"/meet-the-founder/", label:"Meet the founder" },
  { number:"03", title:"Meet the Team", detail:"Get to know the people who help bring Fate & Found to life.", href:"/meet-the-team/", label:"Meet the team" },
  { number:"04", title:"Partnerships", detail:"Discover collaboration opportunities and ways to work with Fate & Found.", href:"/partnerships/", label:"Explore partnerships" },
  { number:"05", title:"Shopping Guides", detail:"Find practical guidance for shopping pre-loved clothing with confidence.", href:"/guides/", label:"Read the guides" },
  { number:"06", title:"Store Policies", detail:"Read the policies and important information about shopping with us.", href:"/policies/", label:"View store policies" },
  { number:"07", title:"Contact", detail:"Get in touch with the Fate & Found team.", href:"/contact-us/", label:"Contact us" },
];
export default function DiscoverPage(){return <main className="ff-discover-page"><section className="ff-discover-hero"><p className="eyebrow">THE WORLD OF FATE &amp; FOUND</p><h1>Discover <em>more.</em></h1><p>Explore the people, stories, inspiration and useful information behind Fate &amp; Found.</p></section><section className="ff-discover-grid" aria-label="Discover pages">{links.map(item=><a className="ff-discover-card" href={item.href} key={item.number}><span>{item.number} / DISCOVER</span><h2>{item.title}</h2><p>{item.detail}</p><strong>{item.label} <i>↗</i></strong></a>)}</section><section className="ff-discover-bottom"><p className="eyebrow">FATE &amp; FOUND</p><h2>Good clothes deserve another life.</h2><a href="/#shop">Explore the shop ↗</a></section></main>}
