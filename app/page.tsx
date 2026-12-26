"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getAutomaticTheme } from "@/lib/seasonal-themes";
import emailjs from "@emailjs/browser";
import NewsletterSignup from "@/components/NewsletterSignup";
import CloudMascot from "@/components/CloudMascot";
import { useShoppingBag } from "@/lib/use-shopping-bag";

type Product = { id: string; name: string; category: string; price: number; size: string; brand: string; colour?: string | null; material?: string | null; pattern?: string | null; condition: string; description: string; images: string[]; image?: string; tags?: string[]; search_keywords?: string[]; is_featured?: boolean; status: "available" | "reserved" | "sold" };

const baseCategories = ["Tops", "Bottoms", "Dresses", "Knitwear", "Outerwear", "Shoes", "Accessories"];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const categories = useMemo(() => ["All pieces", ...Array.from(new Set([...baseCategories, ...products.map(product => product.category).filter(Boolean)]))], [products]);
  const [productsLoadError, setProductsLoadError] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All pieces");
  const [sort, setSort] = useState("featured");
  const [sizeFilter, setSizeFilter] = useState("All sizes");
  const [conditionFilter, setConditionFilter] = useState("All conditions");
  const [brandFilter, setBrandFilter] = useState("All brands");
  const [colourFilter, setColourFilter] = useState("All colours");
  const [materialFilter, setMaterialFilter] = useState("All materials");
  const [patternFilter, setPatternFilter] = useState("All patterns");
  const [availabilityFilter, setAvailabilityFilter] = useState("All availability");
  const [showMobileFilters, setShowMobileFilters] = useState(false); // Mobile-only collapsible storefront filter panel.
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [mobileVisibleCount, setMobileVisibleCount] = useState(6);
  const [desktopVisibleCount, setDesktopVisibleCount] = useState(8);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [homepageSlideIndex, setHomepageSlideIndex] = useState(0);
  const [homepageSlideshowPaused, setHomepageSlideshowPaused] = useState(false);
  const homepageFeaturedProducts = useMemo(() => products.filter(product => product.is_featured && product.status === "available" && Boolean(product.images?.[0])), [products]);
  const activeHomepageProduct = homepageFeaturedProducts.length ? homepageFeaturedProducts[homepageSlideIndex % homepageFeaturedProducts.length] : null;
  const [saved, setSaved] = useState<string[]>([]);
  const { bag, setBag, bagLoaded } = useShoppingBag();
  const [panel, setPanel] = useState<"saved" | "bag" | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutAccountChoice, setCheckoutAccountChoice] = useState(true);
  const [customerSignedIn, setCustomerSignedIn] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutOrderNumber, setCheckoutOrderNumber] = useState("");
  const [checkoutForm, setCheckoutForm] = useState({ customer_name: "", customer_email: "", customer_phone: "", fulfilment_method: "pickup" as "pickup" | "shipping", address_line1: "", suburb: "", city: "", postcode: "", customer_note: "" });
  const [notice, setNotice] = useState("");
  const [formType, setFormType] = useState("General enquiry");
  const [formSent, setFormSent] = useState(false);
  const [formBusy, setFormBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [zoomedImageUrl, setZoomedImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedProduct && !zoomedImageUrl) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (zoomedImageUrl) setZoomedImageUrl(null);
        else setSelectedProduct(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProduct, zoomedImageUrl]);
  const [siteSettings,setSiteSettings] = useState({theme:"rose",sparkles_enabled:true,music_enabled:false,youtube_playlist_url:""});
  const [automaticTheme,setAutomaticTheme] = useState("rose");
  const [homepageVideos,setHomepageVideos] = useState<Array<{id:string;title:string;caption:string|null;video_url:string;video_type:string}>>([]);
  const [showMusic,setShowMusic] = useState(false);
  const [founderPreview,setFounderPreview] = useState<{name:string;title:string;photo:string;intro:string}|null>(null);
  const [productReviews,setProductReviews] = useState<Array<{id:string;reviewer_name:string;rating:number;title:string;review_text:string;created_at:string}>>([]);
  const [shopGuides,setShopGuides] = useState({"size_guide":"Our pieces come from different brands and eras, so the size on the label is a guide rather than a guarantee. Compare the labelled size with a similar garment you already own. When measurements are provided, lay the garment flat and measure across the garment; double the width for an approximate body circumference only when appropriate. Bust: measure around the fullest part. Waist: measure around the natural waist. Hips: measure around the fullest part. Length: measure from the highest shoulder point to the hem. Allow for small measurement variations.","condition_new":"Unused and unworn, with original tags where available. Any packaging or tags included will be noted in the listing.","condition_excellent":"Pre-loved and in excellent shape, with little to no visible wear. No noticeable flaws unless specifically noted.","condition_very_good":"Gently worn and very well cared for. Minor signs of wear may be present and will be described in the listing.","condition_good":"Previously worn with visible, ordinary signs of use. Any marks, pilling, fading or other wear will be described and photographed where possible.","condition_fair":"More noticeable wear or flaws. The listing will explain and photograph known marks, damage, repairs or other imperfections before purchase."});
  const [reviewForm,setReviewForm] = useState({order_number:"",customer_email:"",rating:"5",title:"",review_text:""});
  const [reviewBusy,setReviewBusy] = useState(false);
  const [reviewMessage,setReviewMessage] = useState("");


  useEffect(() => {
    if (!supabase) { setProductsLoading(false); setProductsLoadError(true); return; }
    const client = supabase;
    const loadProducts = async () => {
      try {
        const { data, error } = await client.from("products").select("id,name,category,price,sale_price,size,brand,condition,description,images,stock_status,tags,search_keywords,is_featured,colour,material,pattern").eq("is_published", true).order("created_at", { ascending: false }).abortSignal(AbortSignal.timeout(12000));
        if (error) { setProductsLoadError(true); return; }
        if (data) setProducts(data.map((item) => ({ id: item.id, name: item.name, category: item.category, price: Number(item.sale_price ?? item.price), size: item.size || "One size", brand: item.brand || "", colour: item.colour || "", material: item.material || "", pattern: item.pattern || "", condition: item.condition, description: item.description || "", images: item.images || [], image: item.images?.[0], tags: item.tags || [], search_keywords: item.search_keywords || [], is_featured: item.is_featured === true, status: item.stock_status })));
      } catch {
        setProductsLoadError(true);
      } finally {
        setProductsLoading(false);
      }
    };
    void loadProducts();
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.from("founder_story").select("content").eq("id",1).eq("is_published",true).maybeSingle().then(({data}) => { if(data?.content){const c=data.content;const h=c.homepage_intro||{name:c.founder_name||"",title:c.founder_title||"",photo:c.founder_photo||"",intro:c.intro||""};if(typeof c.homepage_published!=="boolean"||c.homepage_published)setFounderPreview(h);} });
    Promise.all([
      supabase.from("site_experience_settings").select("theme,sparkles_enabled,music_enabled,youtube_playlist_url").eq("id",1).maybeSingle(),
      supabase.from("homepage_videos").select("id,title,caption,video_url,video_type").eq("is_published",true).order("display_order",{ascending:true}).order("created_at",{ascending:false}),
      supabase.from("shop_guides").select("size_guide,condition_new,condition_excellent,condition_very_good,condition_good,condition_fair").eq("id",1).maybeSingle()
    ]).then(([settingsResult,videosResult,guidesResult]) => {
      if (settingsResult.data) setSiteSettings({theme:settingsResult.data.theme||"rose",sparkles_enabled:settingsResult.data.sparkles_enabled!==false,music_enabled:settingsResult.data.music_enabled===true,youtube_playlist_url:settingsResult.data.youtube_playlist_url||""});
      if (videosResult.data) setHomepageVideos(videosResult.data);
      if (guidesResult.data) setShopGuides({...shopGuides,...guidesResult.data});
    });
  }, []);

  useEffect(() => {
    const refreshTheme = () => setAutomaticTheme(getAutomaticTheme());
    refreshTheme();
    const timer = window.setInterval(refreshTheme, 60 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>(
      ".site-shell > section, .site-shell > footer, .site-shell > .marquee"
    ));
    if (!targets.length) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("ff-in-view"));
      return;
    }
    targets.forEach((target) => target.classList.add("ff-reveal"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("ff-in-view");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: "0px" });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    try {
      const storedSaved = JSON.parse(localStorage.getItem("ff-saved") || "[]");
      if (Array.isArray(storedSaved)) setSaved(storedSaved.filter((id): id is string => typeof id === "string"));
    } catch { /* Ignore invalid local browser storage. */ }
  }, []);

  useEffect(() => { localStorage.setItem("ff-saved", JSON.stringify(saved)); }, [saved]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setCustomerSignedIn(Boolean(session));
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const signedIn = Boolean(data.session);
      setCustomerSignedIn(signedIn);
      if (data.session?.user) setCheckoutForm(current => ({ ...current, customer_name: current.customer_name || String(data.session.user.user_metadata?.full_name || ""), customer_email: current.customer_email || data.session.user.email || "" }));
      if (new URLSearchParams(window.location.search).get("checkout") === "1") {
        setPanel("bag");
        setCheckoutOpen(true);
        setCheckoutAccountChoice(!signedIn);
        window.history.replaceState({}, "", window.location.pathname);
      }
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  const visible = useMemo(() => {
    const result = products.filter(p => (category === "All pieces" || p.category === category) && (sizeFilter === "All sizes" || p.size === sizeFilter) && (conditionFilter === "All conditions" || p.condition === conditionFilter) && (brandFilter === "All brands" || p.brand === brandFilter) && (colourFilter === "All colours" || (p.colour || "") === colourFilter) && (materialFilter === "All materials" || (p.material || "") === materialFilter) && (patternFilter === "All patterns" || (p.pattern || "") === patternFilter) && (availabilityFilter === "All availability" || p.status === availabilityFilter) && (p.name + " " + p.category + " " + p.size + " " + p.brand + " " + (p.tags || []).join(" ") + " " + (p.search_keywords || []).join(" ")).toLowerCase().includes(query.toLowerCase()));
    if (sort === "featured") result.sort((a,b) => Number(Boolean(b.is_featured))-Number(Boolean(a.is_featured)));
    if (sort === "price-low") result.sort((a,b) => a.price-b.price);
    if (sort === "price-high") result.sort((a,b) => b.price-a.price);
    return result;
  }, [products, query, category, sort, sizeFilter, conditionFilter, brandFilter, colourFilter, materialFilter, patternFilter, availabilityFilter]);

  useEffect(() => {
    if (homepageFeaturedProducts.length < 2 || homepageSlideshowPaused) return;
    const timer = window.setInterval(() => setHomepageSlideIndex(index => (index + 1) % homepageFeaturedProducts.length), 5200);
    return () => window.clearInterval(timer);
  }, [homepageFeaturedProducts.length, homepageSlideshowPaused]);

  useEffect(() => {
    if (homepageSlideIndex >= homepageFeaturedProducts.length) setHomepageSlideIndex(0);
  }, [homepageFeaturedProducts.length, homepageSlideIndex]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 600px)");
    const updateViewport = () => setIsMobileViewport(media.matches);
    updateViewport();
    media.addEventListener("change", updateViewport);
    return () => media.removeEventListener("change", updateViewport);
  }, []);

  useEffect(() => {
    setMobileVisibleCount(6);
    setDesktopVisibleCount(8);
  }, [query, category, sizeFilter, conditionFilter, brandFilter, colourFilter, materialFilter, patternFilter, availabilityFilter, sort]);

  const displayedProducts = isMobileViewport ? visible.slice(0, mobileVisibleCount) : visible.slice(0, desktopVisibleCount);
  const editorialImages = products.flatMap(product => (product.images || []).filter(Boolean).map(image => ({ image, name: product.name, category: product.category }))).slice(0, 3);

  const flash = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(""), 2600); };
  const toggleSaved = (id: string) => {
    const alreadySaved = saved.includes(id);
    setSaved(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id]);
    window.dispatchEvent(new CustomEvent("ff:cloud-message", {
      detail: { message: alreadySaved ? "I’ve removed that piece from your saved finds." : "A lovely choice! I’ve saved that find to your favourites." }
    }));
  };
  const addToBag = (id: string) => {
    const product = products.find(item => item.id === id);
    if (!product || product.status !== "available") { flash("This piece is no longer available."); return; }
    const alreadyInBag = bag.includes(id);
    setBag(current => current.includes(id) ? current : [...current, id]);
    flash(alreadyInBag ? "This one-off piece is already in your bag." : "Added to your bag.");
    window.dispatchEvent(new CustomEvent("ff:cloud-message", { detail: { message: alreadyInBag ? "That lovely find is already waiting in your bag." : "Lovely choice! I've added that one-off find to your bag." } }));
  };
  const removeFromBag = (id: string) => setBag(current => current.filter(item => item !== id));
  const bagProducts = bag.map(id => products.find(product => product.id === id)).filter((product): product is Product => product !== undefined && product.status === "available");

  useEffect(() => {
    if (!bagLoaded || productsLoading || productsLoadError) return;
    const availableIds = new Set(products.filter(product => product.status === "available").map(product => product.id));
    setBag(current => current.filter(id => availableIds.has(id)));
  }, [bagLoaded, productsLoading, productsLoadError, products]);
  const bagCount = productsLoading || productsLoadError ? bag.length : bagProducts.length;
  const bagTotal = bagProducts.reduce((total, product) => total + product.price, 0);

  async function submitCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) { setCheckoutError("The store is not connected right now. Please try again later."); return; }
    if (bagProducts.length === 0) { setCheckoutError("Your bag is empty. Add an available piece before checking out."); return; }
    setCheckoutBusy(true);
    setCheckoutError("");
    try {
      const shippingAddress = checkoutForm.fulfilment_method === "shipping" ? {
        address_line1: checkoutForm.address_line1.trim(),
        suburb: checkoutForm.suburb.trim(),
        city: checkoutForm.city.trim(),
        postcode: checkoutForm.postcode.trim(),
        country: "New Zealand",
      } : null;
      const { data, error } = await supabase.functions.invoke("create-order", {
        body: {
          customer_name: checkoutForm.customer_name.trim(),
          customer_email: checkoutForm.customer_email.trim(),
          customer_phone: checkoutForm.customer_phone.trim() || null,
          fulfilment_method: checkoutForm.fulfilment_method,
          shipping_address: shippingAddress,
          customer_note: checkoutForm.customer_note.trim() || null,
          items: bagProducts.map(product => ({ product_id: product.id, quantity: 1 })),
        },
      });
      if (error) {
        let detail = error.message || "The order could not be submitted.";
        try {
          const response = (error as { context?: Response }).context;
          if (response) {
            const body = await response.clone().json();
            if (typeof body.error === "string") detail = body.error;
          }
        } catch { /* Keep the original function error. */ }
        throw new Error(detail);
      }
      const orderNumber = data?.order?.order_number;
      if (!orderNumber || typeof data?.checkout_url !== "string" || !data.checkout_url.startsWith("https://checkout.stripe.com/")) {
        throw new Error("Stripe did not return a valid secure checkout link. Please try again or contact us.");
      }
      window.location.assign(data.checkout_url);
      return;
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : "We could not submit your order. Please try again.");
    } finally {
      setCheckoutBusy(false);
    }
  }

  useEffect(() => {
    if (!selectedProduct || !supabase) { setProductReviews([]); return; }
    let active = true;
    supabase.from("product_reviews").select("id,reviewer_name,rating,title,review_text,created_at")
      .eq("product_id", selectedProduct.id).eq("status", "approved")
      .order("created_at", { ascending: false })
      .then(({ data }) => { if (active) setProductReviews((data || []) as typeof productReviews); });
    return () => { active = false; };
  }, [selectedProduct]);

  async function submitProductReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !selectedProduct) { setReviewMessage("Reviews are temporarily unavailable."); return; }
    setReviewBusy(true); setReviewMessage("");
    try {
      const { error } = await supabase.rpc("submit_product_review", {
        p_order_number: reviewForm.order_number.trim(),
        p_customer_email: reviewForm.customer_email.trim(),
        p_product_id: selectedProduct.id,
        p_rating: Number(reviewForm.rating),
        p_title: reviewForm.title.trim(),
        p_review_text: reviewForm.review_text.trim()
      });
      if (error) throw error;
      setReviewForm({order_number:"",customer_email:"",rating:"5",title:"",review_text:""});
      setReviewMessage("Thank you. Your review has been submitted for approval.");
    } catch (error) {
      setReviewMessage(error instanceof Error ? error.message : "We could not submit your review. Check your order details and try again.");
    } finally { setReviewBusy(false); }
  }

  const viewProduct = (product: Product) => {
    setSelectedProduct(product);
    setGalleryIndex(0);
  };

  const playlistId = siteSettings.youtube_playlist_url.match(/(?:list=)([A-Za-z0-9_-]+)/)?.[1] || "";
  const youtubeId = (url:string) => url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/)?.[1] || "";

  return <main className="site-shell" data-ff-theme={siteSettings.theme === "auto" ? automaticTheme : siteSettings.theme}>
    {siteSettings.sparkles_enabled && <div className="ff-sparkle-layer" aria-hidden="true"/>}
    <div className="announcement">PRE-LOVED, RE-LOVED <span>✳</span> A MORE THOUGHTFUL WAY TO FIND YOUR NEXT FAVOURITE</div>
    <header className="site-header ff-site-header">
      <a className="logo-link ff-brand-link" href="/" aria-label="Fate and Found home">
        <img src="/logo.svg" alt="Fate & Found"/>
      </a>
      <nav className={`store-nav ff-primary-nav ${mobileNavOpen ? "is-open" : ""}`} id="primary-store-navigation" aria-label="Main navigation">
        <a className="ff-nav-link" href="#shop" onClick={() => setMobileNavOpen(false)}>The Shop</a>
        <a className="ff-nav-link" href="#swap" onClick={() => setMobileNavOpen(false)}>Swap Shop</a>
        <details className="discover-menu ff-discover-menu">
          <summary className="ff-nav-link">Discover <span aria-hidden="true">⌄</span></summary>
          <div className="discover-dropdown ff-discover-dropdown">
            <div className="ff-discover-intro"><span>THE WORLD OF FATE &amp; FOUND</span><strong>More to discover.</strong><p>Stories, style and thoughtful ways to find your next favourite.</p></div>
            <div className="ff-discover-links">
              <a href="#collections" onClick={() => setMobileNavOpen(false)}><span>01</span> Collections <b aria-hidden="true">↗</b></a>
              <a href="#about" onClick={() => setMobileNavOpen(false)}><span>02</span> Our Story <b aria-hidden="true">↗</b></a>
              <a href="/style-archive/" onClick={() => setMobileNavOpen(false)}><span>03</span> The Lookbook <b aria-hidden="true">↗</b></a>
              <a href="/meet-the-founder/" onClick={() => setMobileNavOpen(false)}><span>04</span> Meet the Founder <b aria-hidden="true">↗</b></a>
              <a href="/partnerships/" onClick={() => setMobileNavOpen(false)}><span>05</span> Partnerships <b aria-hidden="true">↗</b></a>
            </div>
          </div>
        </details>
        <a className="ff-nav-link" href="#contact" onClick={() => setMobileNavOpen(false)}>Contact</a>
        <a className="ff-mobile-account" href="/account/" onClick={() => setMobileNavOpen(false)}>{customerSignedIn ? "My account" : "Log in / Create account"} <span aria-hidden="true">↗</span></a>
      </nav>
      <div className="header-actions ff-header-actions">
        <a className="header-account-link ff-account-link" href="/account/">{customerSignedIn ? "My account" : "Log in"}</a>
        <button className="ff-saved-link" type="button" aria-label={`Open saved items, ${saved.length} saved`} onClick={() => setPanel("saved")}><span aria-hidden="true">♡</span><span className="ff-action-label">Saved</span><span className="ff-action-count">{saved.length}</span></button>
        <a className="header-bag-link ff-bag-link" href="/bag/" aria-live="polite"><span className="ff-bag-icon" aria-hidden="true">♧</span><span>Bag</span><span className="ff-action-count">{bagCount}</span></a>
      </div>
      <button className="store-nav-toggle ff-menu-toggle" type="button" aria-controls="primary-store-navigation" aria-expanded={mobileNavOpen} aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"} onClick={() => setMobileNavOpen(open => !open)}>
        <span></span><span></span><span></span>
      </button>
    </header>

    <section className="ff-home-hero ff-home-hero-editorial ff-home-hero-campaign" aria-labelledby="ff-home-hero-title">
      <div className="ff-cloud-wordmark-wrap">
        <p className="ff-cloud-wordmark-kicker">PRE-LOVED · RE-LOVED · RE-IMAGINED</p>
        <h1 id="ff-home-hero-title" className="ff-cloud-wordmark" aria-label="Fate and Found"><span>FATE</span><i aria-hidden="true">&amp;</i><span>FOUND</span></h1>
        <p className="ff-cloud-wordmark-tagline">Lovely things find their way.</p>
      </div>
      <div className="ff-home-featured-carousel" aria-label="Featured clothing slideshow" aria-roledescription="carousel">
        <div className="ff-home-featured-heading"><span>THE LATEST FINDS</span><span>AN EDIT OF ONE-OFF PIECES</span></div>
        {activeHomepageProduct ? <div className="ff-home-featured-slide" key={activeHomepageProduct.id}>
          <a className="ff-home-featured-photo" href="#shop" aria-label={"Shop "+activeHomepageProduct.name}>
            <img src={activeHomepageProduct.images[0]} alt={activeHomepageProduct.name} />
          </a>
          <div className="ff-home-featured-details">
            <div><span className="ff-home-featured-category">{activeHomepageProduct.category} · {activeHomepageProduct.size}</span><h2>{activeHomepageProduct.name}</h2><p>{activeHomepageProduct.brand || "A one-off pre-loved find"}</p></div>
            <strong>{"$"+activeHomepageProduct.price.toFixed(2)}</strong>
          </div>
          <div className="ff-home-featured-controls">
            <div className="ff-home-featured-dots" aria-label="Choose featured item">{homepageFeaturedProducts.map((product,index)=><button key={product.id} type="button" className={index===homepageSlideIndex?"active":""} onClick={()=>setHomepageSlideIndex(index)} aria-label={"Show featured item "+(index+1)} aria-current={index===homepageSlideIndex?"true":undefined}/>)}</div>
            <div className="ff-home-featured-arrows"><button type="button" aria-label="Previous featured item" onClick={()=>setHomepageSlideIndex(index=>(index-1+homepageFeaturedProducts.length)%homepageFeaturedProducts.length)}>←</button><button type="button" aria-label={homepageSlideshowPaused?"Resume slideshow":"Pause slideshow"} onClick={()=>setHomepageSlideshowPaused(paused=>!paused)}>{homepageSlideshowPaused?"Play":"Pause"}</button><button type="button" aria-label="Next featured item" onClick={()=>setHomepageSlideIndex(index=>(index+1)%homepageFeaturedProducts.length)}>→</button></div>
          </div>
        </div> : <div className="ff-home-featured-empty"><span>THE NEXT LOVELY FIND</span><p>Our next featured pieces are being chosen.</p><small>Look out for the latest edit.</small></div>}
        <a className="ff-home-featured-shop-link" href="#shop">SHOP THE COLLECTION <span aria-hidden="true">↗</span></a>
      </div>
      <div className="ff-home-campaign-foot"><span>THOUGHTFULLY FOUND</span><i>✳</i><span>ONE-OFF PIECES</span><i>✳</i><span>GIVE GOOD CLOTHING ANOTHER CHAPTER</span></div>
    </section>
    <div className="ff-home-trust-strip" aria-label="About Fate and Found">
      <span>Pre-loved fashion</span><i aria-hidden="true">✧</i><span>One-off pieces</span><i aria-hidden="true">✧</i><span>Community-minded style</span>
    </div>

    <section className="shop-section section-wrap" id="shop">
      <div className="ff-collection-heading">
        <p className="eyebrow">THE FATE &amp; FOUND EDIT</p>
        <h2>Pieces with <em>another story.</em></h2>
        <p>Thoughtfully chosen pre-loved fashion. Every piece is one of a kind.</p>
      </div>
      <div className="shop-guide-links"><a href="/guides/#size-guide">Size guide ↗</a><a href="/guides/#condition-guide">Condition guide ↗</a></div>
      <div className="shop-tools"><label className="search-box"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search clothing, sizes and styles" aria-label="Search products"/></label><label className="sort-box">SORT BY <select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
      <div className="category-tabs" aria-label="Filter products">{categories.map(c=><button key={c} className={category===c?"selected":""} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      <button type="button" className="mobile-filter-toggle" aria-expanded={showMobileFilters} aria-controls="mobile-shop-filters" onClick={()=>setShowMobileFilters(open=>!open)}><span>☷</span> {showMobileFilters?"HIDE FILTERS":"FILTER"} <span className="mobile-filter-chevron">{showMobileFilters?"−":"＋"}</span></button>
      <div id="mobile-shop-filters" className={`shop-filters ${showMobileFilters?"mobile-open":""}`} aria-label="Additional product filters">
        <label>SIZE<select value={sizeFilter} onChange={e=>setSizeFilter(e.target.value)}><option>All sizes</option>{Array.from(new Set(products.map(p=>p.size).filter(Boolean))).sort().map(size=><option key={size}>{size}</option>)}</select></label>
        <label>CONDITION<select value={conditionFilter} onChange={e=>setConditionFilter(e.target.value)}><option>All conditions</option>{Array.from(new Set(products.map(p=>p.condition).filter(Boolean))).sort().map(condition=><option key={condition}>{condition}</option>)}</select></label>
        <label>BRAND<select value={brandFilter} onChange={e=>setBrandFilter(e.target.value)}><option>All brands</option>{Array.from(new Set(products.map(p=>p.brand).filter(Boolean))).sort().map(brand=><option key={brand}>{brand}</option>)}</select></label>
        <label>COLOUR<select value={colourFilter} onChange={e=>setColourFilter(e.target.value)}><option>All colours</option>{Array.from(new Set(products.map(p=>p.colour).filter(Boolean))).sort().map(colour=><option key={colour}>{colour}</option>)}</select></label><label>MATERIAL<select value={materialFilter} onChange={e=>setMaterialFilter(e.target.value)}><option>All materials</option>{Array.from(new Set(products.map(p=>p.material).filter(Boolean))).sort().map(v=><option key={v}>{v}</option>)}</select></label><label>PATTERN<select value={patternFilter} onChange={e=>setPatternFilter(e.target.value)}><option>All patterns</option>{Array.from(new Set(products.map(p=>p.pattern).filter(Boolean))).sort().map(v=><option key={v}>{v}</option>)}</select></label><label>AVAILABILITY<select value={availabilityFilter} onChange={e=>setAvailabilityFilter(e.target.value)}><option>All availability</option><option value="available">Available</option><option value="reserved">Reserved</option><option value="sold">Sold</option></select></label>
        {(sizeFilter!=="All sizes" || conditionFilter!=="All conditions" || brandFilter!=="All brands" || colourFilter!=="All colours" || materialFilter!=="All materials" || patternFilter!=="All patterns" || availabilityFilter!=="All availability" || category!=="All pieces" || query) && <button type="button" className="text-button" onClick={()=>{setSizeFilter("All sizes");setConditionFilter("All conditions");setBrandFilter("All brands");setColourFilter("All colours");setMaterialFilter("All materials");setPatternFilter("All patterns");setAvailabilityFilter("All availability");setCategory("All pieces");setQuery("");}}>Clear all filters</button>}
      </div>
      {visible.length ? <><p className="shop-result-count">{visible.length} {visible.length===1?"piece":"pieces"} in Found By Fate</p><div className="product-grid">{displayedProducts.map(p=><article className="product-card" key={p.id}><div className="product-photo" role="button" tabIndex={0} aria-label={"View details for "+p.name} onClick={()=>viewProduct(p)} onKeyDown={event=>{if(event.target!==event.currentTarget)return;if(event.key==="Enter"||event.key===" "){event.preventDefault();viewProduct(p);}}}>{p.image?<img src={p.image} alt={p.name}/>:<span>FATE & FOUND<br/>PRODUCT PHOTO</span>}<button className="heart" aria-label="Save item" onClick={event=>{event.stopPropagation();toggleSaved(p.id);}}>{saved.includes(p.id)?"♥":"♡"}</button>{p.status==="sold"&&<span className="sold-label">SOLD</span>}</div><div className="product-info"><div><h3>{p.name}</h3><p>{p.category} · Size {p.size} · {p.condition}{p.brand ? ` · ${p.brand}` : ""}</p></div><strong>${p.price.toFixed(2)}</strong></div><p className="product-description">{p.description}</p><p className="product-condition-note">{p.condition==="Like New"?shopGuides.condition_excellent:shopGuides[("condition_"+p.condition.toLowerCase().replace(/\s+/g,"_")) as keyof typeof shopGuides] || "See our condition guide for details."}</p><button className="add-button" onClick={()=>viewProduct(p)}>View item details</button>{p.status==="available"&&<button className="add-button" onClick={()=>addToBag(p.id)}>Add to bag</button>}</article>)}</div>{isMobileViewport && displayedProducts.length < visible.length && <button type="button" className="mobile-load-more" onClick={() => setMobileVisibleCount(count => count + 6)}>Load more</button>}{isMobileViewport && mobileVisibleCount > 6 && <button type="button" className="mobile-load-more mobile-show-less" onClick={() => setMobileVisibleCount(6)}>Show less</button>}{!isMobileViewport && displayedProducts.length < visible.length && <button type="button" className="desktop-load-more" onClick={() => setDesktopVisibleCount(count => count + 8)}>Load more</button>}{!isMobileViewport && desktopVisibleCount > 8 && <button type="button" className="desktop-load-more desktop-view-less" onClick={() => setDesktopVisibleCount(8)}>View less</button>}</> : <div className="empty-shop"><CloudMascot className="empty-shop-cloud" decorative/><p className="eyebrow">{productsLoading ? "LOADING FOUND BY FATE" : "THE FIRST DROP IS ON ITS WAY"}</p><h3>{productsLoading ? <>A moment, <em>please.</em></> : products.length ? <>No pieces <em>match just yet.</em></> : <>Something lovely is<br/><em>being found.</em></>}</h3><p>{productsLoading ? "We are finding the latest pieces for you." : productsLoadError ? "The shop could not connect to its product catalogue. Please try again shortly." : products.length ? "Try changing your search or filters to see more of the collection." : "Our clothing photos and individual item details will be added when the store collection is ready. Check back soon for the first edit."}</p>{!productsLoading && products.length>0 && <button className="text-button" onClick={()=>{setQuery("");setCategory("All pieces");setSizeFilter("All sizes");setConditionFilter("All conditions");setBrandFilter("All brands");setAvailabilityFilter("All availability");}}>Clear filters ↗</button>}</div>}
    </section>



    
    {homepageVideos.length>0 && <section className="homepage-video-section section-wrap" id="model-films"><div className="section-title-row"><div><p className="eyebrow">FATE &amp; FOUND PRESENTS</p><h2>The faces of <em>the edit.</em></h2><p className="section-subtitle">Model films, campaign moments and a little style inspiration.</p></div><span className="small-note">MODEL FILMS</span></div><div className="homepage-video-grid">{homepageVideos.map(video=><article className="homepage-video-card" key={video.id}><div className="homepage-video-frame">{video.video_type==="youtube" && youtubeId(video.video_url) ? <iframe src={`https://www.youtube-nocookie.com/embed/${youtubeId(video.video_url)}?rel=0`} title={video.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/> : <video src={video.video_url} controls playsInline preload="metadata"/>}</div><div><h3>{video.title}</h3>{video.caption&&<p>{video.caption}</p>}</div></article>)}</div></section>}

    {founderPreview?.intro?.trim() && <section className="founder-home-intro" aria-label="A personal introduction"><div className="founder-home-inner"><div className="founder-home-photo-wrap"><div className="founder-home-photo">{founderPreview.photo?<img src={founderPreview.photo} alt={founderPreview.name||"Fate & Found founder"}/>:<span>F&amp;F</span>}</div><span className="founder-home-photo-caption">THE PERSON BEHIND FATE &amp; FOUND</span></div><div className="founder-home-copy"><p className="eyebrow">A PERSONAL INTRODUCTION <span>✳</span></p><h2>More than a shop.<br/><em>A story with a person behind it.</em></h2><div className="founder-home-rule" aria-hidden="true"/><h3>{founderPreview.name}</h3><p className="founder-home-role">{founderPreview.title}</p><p className="founder-home-message">{founderPreview.intro}</p><a className="founder-home-link" href="/meet-the-founder/">A little more about me <span aria-hidden="true">↗</span></a></div><span className="founder-home-watermark" aria-hidden="true">F&amp;F</span></div></section>}

    {false && (<section className="collection-feature" id="collections"><div className="collection-art"><div className="collection-frame"><span>FATE & FOUND</span><strong>THE<br/>PRE-LOVED<br/><i>EDIT</i></strong><small>ONE-OF-A-KIND FINDS</small></div></div><div className="collection-copy"><p className="eyebrow">A NEW WAY TO LOOK AT OLD FAVOURITES</p><h2>Style that<br/>comes <em>around.</em></h2><p>We believe the best wardrobe is one that keeps evolving. Explore individual pre-loved finds and give good clothing another chance to be loved.</p><a className="button outline-button" href="#shop">Discover the shop ↗</a></div></section>)}

    <section className="swap-section section-wrap" id="swap"><div className="section-title-row"><div><p className="eyebrow">THE FATE & FOUND SWAP SHOP</p><h2>Bring. Swap. <em>Love.</em></h2><p className="section-subtitle">A simple cycle that keeps good clothing moving.</p></div></div><div className="swap-steps"><article><span>01</span><h3>Bring</h3><p>Bring in clean, wearable clothing that is ready for another person to enjoy.</p></article><article><span>02</span><h3>Swap</h3><p>Our swap process helps make exchanging pieces clear and fair. The exact acceptance and credit rules will be published before swaps open.</p></article><article><span>03</span><h3>Love</h3><p>Choose a pre-loved find, take it home, and give it a whole new story.</p></article></div><div className="swap-location"><div><p className="eyebrow">VISIT THE SWAP SHOP</p><h3>Find us at <em>Whare Manaaki.</em></h3><p className="swap-location-address">Whare Manaaki<br/>26 North Street<br/>Palmerston North</p><p className="swap-parking-note"><strong>Parking:</strong> Road parking only. There is no driveway or residential parking available.</p></div><a className="button outline-button" href="https://www.google.com/maps/search/?api=1&query=Whare+Manaaki%2C+26+North+Street%2C+Palmerston+North" target="_blank" rel="noopener noreferrer">Get directions ↗</a></div><div className="swap-callout"><p>Interested in swapping?</p><a className="text-button" href="#contact" onClick={()=>setFormType("Clothing swap enquiry")}>Ask us about the swap shop ↗</a></div></section>

    <section className="guides-section section-wrap" id="guides"><p className="eyebrow">SHOP WITH CONFIDENCE</p><h2>Helpful <em>guides.</em></h2><p className="guides-intro">Understand the fit and condition of every pre-loved find before it becomes yours.</p><div className="guide-link-grid"><a href="/guides/#size-guide"><strong>Clothing size guide</strong><span>Labels, fit and garment measurements ↗</span></a><a href="/guides/#condition-guide"><strong>Condition guide</strong><span>What each condition grade means ↗</span></a></div></section>

    <section className="faq-section section-wrap"><p className="eyebrow">A FEW THINGS YOU MIGHT WONDER</p><h2>Good to <em>know.</em></h2><div className="faq-list"><details><summary>What does pre-loved mean?</summary><p>Pre-loved clothing has been owned or worn before and is being offered a new home. Each listing will include its condition and relevant details.</p></details><details><summary>How does the swap shop work?</summary><p>Bring eligible clothing in clean, wearable condition. We will publish the accepted-item rules and swap-credit process before the swap service opens.</p></details><details><summary>Can I return an item?</summary><p>Our final returns, refunds and consumer-rights information will be published before sales begin. Your rights under New Zealand consumer law will still apply.</p></details><details><summary>Do you offer shipping or collection?</summary><p>Delivery and collection options, costs and timeframes will be confirmed before the shop opens.</p></details><details><summary>Are all items one of a kind?</summary><p>Most pre-loved pieces are individual items. Availability will be shown on each product listing once inventory is live.</p></details><details><summary>How do I know the condition of an item?</summary><p>Every listing will include a condition label and a description of any noticeable wear, marks or flaws. We aim to photograph details clearly so you can make an informed choice.</p></details><details><summary>When will I receive an order confirmation?</summary><p>Checkout currently submits an order request only. You will see an order reference on screen, but online payment and automatic order emails are not active yet.</p></details><details><summary>Can I leave a review?</summary><p>Yes. After your order is paid and completed, you can submit a review using your order number and checkout email. Reviews are checked before they appear publicly.</p></details></div></section>

    <section className="contact-section" id="contact"><div><p className="eyebrow">LET'S TALK PRE-LOVED</p><h2>Have a question?<br/><em>We're listening.</em></h2><p>For store, clothing or swap enquiries, send us a message. Our team will get back to you by email.</p><div className="contact-detail">FATE &amp; FOUND <span>PRE-LOVED · RE-LOVED</span></div></div><form className="contact-form" onSubmit={async e=>{e.preventDefault();setFormError("");setFormSent(false);if(!supabase){setFormError("Enquiries are temporarily unavailable. Please try again later.");return;}setFormBusy(true);const form=e.currentTarget;const values=new FormData(form);const enquiry={enquiry_type:String(values.get("enquiry_type")||"General enquiry"),customer_name:String(values.get("from_name")||"").trim(),customer_email:String(values.get("reply_to")||"").trim(),message:String(values.get("message")||"").trim()};try{const {error:saveError}=await supabase.from("customer_enquiries").insert(enquiry);if(saveError)throw saveError;const serviceId=process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;const templateId=process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;const publicKey=process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;let notificationFailed=false;if(serviceId&&templateId&&publicKey){try{await emailjs.send(serviceId,templateId,{to_email:"Fateandfound1@gmail.com",from_name:enquiry.customer_name,reply_to:enquiry.customer_email,enquiry_type:enquiry.enquiry_type,message:enquiry.message,subject:"Fate & Found website enquiry — "+enquiry.enquiry_type},{publicKey,limitRate:{id:"fate-and-found-contact",throttle:10000}});}catch(error){console.error("Contact form notification failed",error);notificationFailed=true;}}else{notificationFailed=true;}form.reset();setFormType("General enquiry");setFormSent(true);if(notificationFailed)setFormError("Your enquiry has been saved in the admin dashboard, but the email notification could not be sent.");}catch(error){console.error("Contact form save failed",error);setFormError("We couldn't save your enquiry. Please try again in a moment.");}finally{setFormBusy(false);}}}><label>WHAT IS THIS ABOUT?<select name="enquiry_type" value={formType} onChange={e=>setFormType(e.target.value)}><option>General enquiry</option><option>Clothing swap enquiry</option><option>Shopping enquiry</option><option>Collaboration</option></select></label><label>YOUR NAME<input name="from_name" required maxLength={100} placeholder="Your name"/></label><label>EMAIL ADDRESS<input name="reply_to" type="email" required maxLength={254} placeholder="you@example.com"/></label><label>YOUR MESSAGE<textarea name="message" required minLength={5} maxLength={5000} rows={4} placeholder="Write your message here..."/></label><button className="button dark-button" type="submit" disabled={formBusy}>{formBusy?"Sending…":"Send enquiry"} <span>↗</span></button>{formSent&&<p className="form-note" role="status">Thank you. Your enquiry has been sent to Fate &amp; Found. We'll be in touch by email.</p>}{formError&&<p className="form-note" role="alert">{formError}</p>}</form></section>

    <NewsletterSignup />

    <footer className="site-footer"><div className="footer-main"><img src="/logo.svg" alt="Fate & Found logo"/><p>Pre-loved, re-loved,<br/>ready for a new story.</p><div className="footer-nav"><a href="#shop">Shop</a><a href="#swap">Swap shop</a><a href="#about">Our story</a><a href="/style-archive/">The Style Archive</a><a href="/policies/">Store policies</a><a href="#contact">Contact</a></div><div className="footer-social"><span>FOLLOW ALONG</span><a href="https://www.instagram.com/f.atefound/" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="https://www.facebook.com/profile.php?id=61592854718625" target="_blank" rel="noopener noreferrer">Facebook ↗</a></div></div><div className="footer-legal"><span>© 2026 FATE &amp; FOUND</span><span>SUSTAINABLE · COMMUNITY · STYLE</span><a href="#home">BACK TO TOP ↑</a></div></footer>

    {selectedProduct&&<div className="drawer-backdrop product-modal-backdrop" onClick={()=>setSelectedProduct(null)}><section className="product-modal" role="dialog" aria-modal="true" aria-label={`${selectedProduct.name} details`} onClick={e=>e.stopPropagation()}><button className="drawer-close" onClick={()=>setSelectedProduct(null)} aria-label="Close item details">×</button><div className="product-modal-gallery"><div className="product-modal-image">{selectedProduct.images[galleryIndex]?<button type="button" className="product-image-zoom" onClick={()=>setZoomedImageUrl(selectedProduct.images[galleryIndex])} aria-label="Enlarge product photo"><img src={selectedProduct.images[galleryIndex]} alt={`${selectedProduct.name} photo ${galleryIndex+1}`}/><span>＋ Zoom</span></button>:<span>PRODUCT PHOTOS<br/>COMING SOON</span>}</div>{selectedProduct.images.length>1&&<div className="product-gallery-thumbs" aria-label="More product photos">{selectedProduct.images.map((src,index)=><button type="button" key={src} className={galleryIndex===index?"active":""} onClick={()=>setGalleryIndex(index)} aria-label={`Show photo ${index+1}`}><img src={src} alt=""/></button>)}</div>}</div><div className="product-modal-copy"><p className="eyebrow">FATE &amp; FOUND · PRE-LOVED</p><h2>{selectedProduct.name}</h2><strong className="modal-price">${selectedProduct.price.toFixed(2)}</strong><p>{selectedProduct.description}</p><dl><div><dt>Category</dt><dd>{selectedProduct.category}</dd></div><div><dt>Size</dt><dd>{selectedProduct.size}</dd></div><div><dt>Brand</dt><dd>{selectedProduct.brand || "Not specified"}</dd></div><div><dt>Condition</dt><dd>{selectedProduct.condition} · <a href="/guides/#condition-guide">What this means ↗</a></dd></div><div><dt>Fit help</dt><dd><a href="/guides/#size-guide">Read the size guide ↗</a></dd></div><div><dt>Availability</dt><dd>{selectedProduct.status==="sold"?"Sold":"Available"}</dd></div></dl><button className="text-button" onClick={()=>toggleSaved(selectedProduct.id)}>{saved.includes(selectedProduct.id)?"♥ Saved to wishlist":"♡ Save to wishlist"}</button>{selectedProduct.status==="available"&&<button className="button dark-button modal-add" onClick={()=>addToBag(selectedProduct.id)}>Add to bag ↗</button>}<section className="product-review-panel"><p className="eyebrow">CUSTOMER NOTES</p><h3>Reviews <em>&amp; ratings.</em></h3>{productReviews.length ? <><div className="review-average"><strong>{(productReviews.reduce((sum,item)=>sum+item.rating,0)/productReviews.length).toFixed(1)} / 5</strong><span>{"★".repeat(Math.round(productReviews.reduce((sum,item)=>sum+item.rating,0)/productReviews.length))} · {productReviews.length} approved {productReviews.length===1?"review":"reviews"}</span></div><div className="product-review-list">{productReviews.map(review=><article key={review.id}><div><strong>{"★".repeat(review.rating)}{"☆".repeat(5-review.rating)}</strong><small>{new Date(review.created_at).toLocaleDateString("en-NZ",{dateStyle:"medium"})}</small></div><h4>{review.title}</h4><p>{review.review_text}</p><span>— {review.reviewer_name}</span></article>)}</div></> : <p className="review-empty">No approved reviews yet. Be the first to share your experience after your order is complete.</p>}<form className="review-submit-form" onSubmit={submitProductReview}><h4>Share your experience</h4><p>Reviews are accepted from customers with a paid, completed order containing this item. All reviews are checked before appearing publicly.</p><label>ORDER NUMBER<input required maxLength={40} value={reviewForm.order_number} onChange={e=>setReviewForm({...reviewForm,order_number:e.target.value})} placeholder="FF-…"/></label><label>ORDER EMAIL<input required type="email" maxLength={254} value={reviewForm.customer_email} onChange={e=>setReviewForm({...reviewForm,customer_email:e.target.value})}/></label><label>YOUR RATING<select value={reviewForm.rating} onChange={e=>setReviewForm({...reviewForm,rating:e.target.value})}><option value="5">5 stars — Excellent</option><option value="4">4 stars — Very good</option><option value="3">3 stars — Good</option><option value="2">2 stars — Fair</option><option value="1">1 star — Poor</option></select></label><label>REVIEW TITLE<input required minLength={3} maxLength={100} value={reviewForm.title} onChange={e=>setReviewForm({...reviewForm,title:e.target.value})}/></label><label>YOUR REVIEW<textarea required minLength={10} maxLength={1500} rows={4} value={reviewForm.review_text} onChange={e=>setReviewForm({...reviewForm,review_text:e.target.value})}/></label>{reviewMessage&&<p className="review-form-message" role="status">{reviewMessage}</p>}<button className="button outline-button" type="submit" disabled={reviewBusy}>{reviewBusy?"Submitting…":"Submit review ↗"}</button></form></section></div></section></div>}
    {panel&&<div className="drawer-backdrop" onClick={()=>setPanel(null)}><aside className="drawer" onClick={e=>e.stopPropagation()}><button className="drawer-close" onClick={()=>setPanel(null)}>×</button><p className="eyebrow">{panel==="saved"?"YOUR SHORTLIST":"YOUR SHOPPING BAG"}</p><h2>{panel==="saved"?"Saved finds":"Shopping bag"}</h2>{panel==="saved" ? (saved.length===0?<p className="drawer-empty">Nothing saved just yet. Tap the heart on a piece to keep it here.</p>:<ul className="drawer-items">{saved.map(id=>{const p=products.find(x=>x.id===id);return p?<li key={id}><span>{p.name} · ${p.price.toFixed(2)}</span><button type="button" className="text-button" onClick={()=>toggleSaved(id)}>Remove</button></li>:null;})}</ul>) : checkoutOrderNumber ? <section className="checkout-confirmation" role="status"><p className="eyebrow">ORDER REQUEST RECEIVED</p><h3>Thank you for shopping <em>pre-loved.</em></h3><strong>{checkoutOrderNumber}</strong><p>Your order has been recorded. Payment is not available yet, so this is an order request rather than a completed purchase. Fate &amp; Found will contact you about payment and ${checkoutForm.fulfilment_method==="pickup"?"collection":"shipping"} arrangements.</p><button type="button" className="button dark-button" onClick={()=>{setCheckoutOrderNumber("");setPanel(null);}}>Continue shopping</button></section> : bagProducts.length===0?<p className="drawer-empty">Your bag is empty. Add an available piece from the shop to see it here.</p>:<><ul className="drawer-items">{bagProducts.map(p=><li key={p.id}><span><strong>{p.name}</strong><small>{p.category} · Size {p.size}</small>${p.price.toFixed(2)}</span><button type="button" className="text-button" onClick={()=>removeFromBag(p.id)}>Remove</button></li>)}</ul><div className="bag-total"><span>Subtotal</span><strong>${bagTotal.toFixed(2)} NZD</strong></div>{!checkoutOpen ? <><p className="drawer-note">Continue to the secure checkout page to choose collection or shipping, enter your details and pay securely through Stripe.</p><button type="button" className="button dark-button checkout-start" onClick={()=>window.location.assign("/bag/")}>Continue to secure checkout ↗</button></> : checkoutAccountChoice ? <section className="checkout-account-choice"><p className="eyebrow">CHECKOUT · YOUR CHOICE</p><h3>How would you like to continue?</h3><p>You can create an account, log in to an existing account, or place your order as a guest. An account is completely optional.</p><a className="button dark-button" href="/account/?mode=signup&returnTo=checkout">Create an account ↗</a><a className="button outline-button" href="/account/?mode=login&returnTo=checkout">Log in ↗</a><button type="button" className="text-button" onClick={()=>setCheckoutAccountChoice(false)}>Continue as guest</button><button type="button" className="text-button" onClick={()=>{setCheckoutOpen(false);setCheckoutError("");}}>Back to bag</button></section> : <form className="checkout-form" onSubmit={submitCheckout}><p className="eyebrow">YOUR DETAILS</p><label>FULL NAME<input required minLength={2} maxLength={120} autoComplete="name" value={checkoutForm.customer_name} onChange={e=>setCheckoutForm({...checkoutForm,customer_name:e.target.value})}/></label><label>EMAIL ADDRESS<input type="email" required autoComplete="email" value={checkoutForm.customer_email} onChange={e=>setCheckoutForm({...checkoutForm,customer_email:e.target.value})}/></label><label>PHONE NUMBER <span>(OPTIONAL)</span><input type="tel" autoComplete="tel" value={checkoutForm.customer_phone} onChange={e=>setCheckoutForm({...checkoutForm,customer_phone:e.target.value})}/></label><fieldset><legend>HOW WOULD YOU LIKE TO RECEIVE YOUR ORDER?</legend><label className="checkout-choice"><input type="radio" name="fulfilment" value="pickup" checked={checkoutForm.fulfilment_method==="pickup"} onChange={()=>setCheckoutForm({...checkoutForm,fulfilment_method:"pickup"})}/> Click and collect</label><label className="checkout-choice"><input type="radio" name="fulfilment" value="shipping" checked={checkoutForm.fulfilment_method==="shipping"} onChange={()=>setCheckoutForm({...checkoutForm,fulfilment_method:"shipping"})}/> Shipping / mailed</label></fieldset>{checkoutForm.fulfilment_method==="shipping"&&<div className="checkout-address"><label>ADDRESS<input required autoComplete="address-line1" value={checkoutForm.address_line1} onChange={e=>setCheckoutForm({...checkoutForm,address_line1:e.target.value})}/></label><label>SUBURB<input required autoComplete="address-level3" value={checkoutForm.suburb} onChange={e=>setCheckoutForm({...checkoutForm,suburb:e.target.value})}/></label><label>CITY / TOWN<input required autoComplete="address-level2" value={checkoutForm.city} onChange={e=>setCheckoutForm({...checkoutForm,city:e.target.value})}/></label><label>POSTCODE<input required inputMode="numeric" autoComplete="postal-code" value={checkoutForm.postcode} onChange={e=>setCheckoutForm({...checkoutForm,postcode:e.target.value})}/></label></div>}<label>ORDER NOTE <span>(OPTIONAL)</span><textarea rows={3} value={checkoutForm.customer_note} onChange={e=>setCheckoutForm({...checkoutForm,customer_note:e.target.value})}/></label>{checkoutForm.fulfilment_method==="shipping"&&<p className="checkout-disclaimer">Shipping cost is not included in this subtotal. We will confirm the delivery charge before payment.</p>}<p className="checkout-disclaimer">You will be redirected to Stripe to pay securely. Your order is confirmed once Stripe completes payment.</p>{checkoutError&&<p className="checkout-error" role="alert">{checkoutError}</p>}<div className="checkout-actions"><button type="button" className="button outline-button" disabled={checkoutBusy} onClick={()=>{setCheckoutOpen(false);setCheckoutError("");}}>Back to bag</button><button type="submit" className="button dark-button" disabled={checkoutBusy}>{checkoutBusy?"Connecting to Stripe…":"Pay securely with Stripe ↗"}</button></div></form>}</> }</aside></div>}

    {zoomedImageUrl&&<div className="product-zoom-backdrop" role="dialog" aria-modal="true" aria-label="Enlarged product photo" onClick={()=>setZoomedImageUrl(null)}><button type="button" className="product-zoom-close" onClick={()=>setZoomedImageUrl(null)} aria-label="Close enlarged photo">×</button><img src={zoomedImageUrl} alt="Enlarged product view" onClick={event=>event.stopPropagation()}/></div>}

    {siteSettings.music_enabled && playlistId && <div className="ff-music-widget"><button type="button" className="ff-music-toggle" onClick={()=>setShowMusic(v=>!v)}>{showMusic?"Hide music player":"♪ Play Fate & Found radio"}</button>{showMusic&&<div className="ff-music-panel"><div className="ff-music-heading"><strong>Fate &amp; Found playlist</strong><button type="button" onClick={()=>setShowMusic(false)} aria-label="Close music player">×</button></div><iframe src={`https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId}&amp;rel=0`} title="Fate & Found music playlist" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/></div>}</div>}

    {notice&&<div className="toast" role="status">{notice}</div>}
  </main>;
}
