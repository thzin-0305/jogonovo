/* Caderninho compartilhado. A chave publishable identifica o projeto e não concede
   acesso por si só: as permissões são controladas pelas políticas SQL no Supabase. */
(() => {
  "use strict";
  const URL = "https://qojxuywittbcvxydrcnl.supabase.co";
  const KEY = "sb_publishable_2mkgxXcdYTeLihYVfsmfIg_JLyoqG09";
  const el = id => document.getElementById(id);
  const inNotesView = () => !el("shared-screen").hidden && !el("bilhetes").hidden;
  const inMomentsView = () => !el("shared-screen").hidden && !el("momentos").hidden;
  const status = message => { el("notes-status").textContent = message; };
  const locked = el("notes-locked"), open = el("notes-open"), history = el("notes-history");
  const loginForm = el("notes-login-form"), sendForm = el("notes-send-form");
  const field = el("notes-body"), loginButton = el("notes-login"), sendButton = el("notes-send");
  const dateFormat = new Intl.DateTimeFormat("pt-BR", {dateStyle:"short",timeStyle:"short"});
  let client, member = null, timer = null, generation = 0, reading = false;
  const PAGE_SIZE = 5;
  let page = 1, totalPages = 1, followLatest = true, pendingLoad = false, navigation = 0;
  const prev = el("notes-prev"), next = el("notes-next"), pageInfo = el("notes-page-info");
  function showPageInfo(total = 0, visible = 0) {
    pageInfo.textContent = "Página " + page + " de " + totalPages + " · " + visible + "/" + PAGE_SIZE + " bilhetes";
    prev.disabled = page <= 1;
    next.disabled = page >= totalPages;
    prev.style.opacity = prev.disabled ? ".45" : "1";
    next.style.opacity = next.disabled ? ".45" : "1";
    pageInfo.title = total + " bilhete(s) guardado(s)";
  }
  // Álbum de fotos: mesma sessão de autenticação, bucket privado.
  const momentsBucket = "caderninho-momentos";
  const momentsLocked = el("moments-locked"), momentsOpen = el("moments-open");
  const momentsGrid = el("moments-grid"), momentsStatus = el("moments-status");
  const cameraButton = el("moments-camera-btn"), galleryButton = el("moments-gallery-btn");
  const cameraInput = el("moments-camera-input"), galleryInput = el("moments-gallery-input");
  const momentsModal = el("moments-modal"), momentsLarge = el("moments-large");
  const momentsPrev = el("moments-prev"), momentsNext = el("moments-next");
  const MOMENTS_PAGE_SIZE = 12;
  let momentsPage = 0, momentsHasNext = false, momentsLoading = false, momentsUploading = false;
  let momentsPending = false, momentsVisible = false, momentsTimer = null, momentsTrigger = null;
  let momentUrls = new Map();
  const momentsNote = message => { momentsStatus.textContent = message; };
  const momentsActive = token => token === generation && !!member;
  function momentsButtons() {
    cameraButton.disabled = momentsUploading || !member;
    galleryButton.disabled = momentsUploading || !member;
    el("moments-refresh").disabled = momentsLoading || momentsUploading || !member;
    momentsPrev.disabled = momentsLoading || momentsUploading || momentsPage === 0;
    momentsNext.disabled = momentsLoading || momentsUploading || !momentsHasNext;
    el("moments-pages").hidden = !momentsPage && !momentsHasNext;
    el("moments-page-info").textContent = "Página " + (momentsPage + 1);
  }
  function closeMoment() {
    if(momentsModal.open) {
      if(typeof momentsModal.close === "function") momentsModal.close();
      else momentsModal.removeAttribute("open");
    }
    momentsLarge.removeAttribute("src");
    momentsTrigger = null;
  }
  function clearMomentUrls() {
    closeMoment();
    momentsGrid.replaceChildren();
    for(const url of momentUrls.values()) window.URL.revokeObjectURL(url);
    momentUrls.clear();
  }
  function lockMoments() {
    clearInterval(momentsTimer); momentsTimer = null;
    momentsPage = 0; momentsHasNext = false; momentsLoading = false;
    momentsUploading = false; momentsPending = false;
    momentsOpen.hidden = true; momentsLocked.hidden = false;
    cameraInput.value = ""; galleryInput.value = "";
    clearMomentUrls();
    momentsNote(""); momentsButtons();
  }
  function unlockMoments() {
    momentsLocked.hidden = true; momentsOpen.hidden = false;
    momentsPage = 0;
    momentsButtons();
    clearInterval(momentsTimer);
    momentsTimer = setInterval(() => {
      if(!document.hidden && momentsVisible && inMomentsView() &&
        momentsPage === 0 && !momentsUploading && !momentsModal.open) void loadMoments();
    },15000);
    if(momentsVisible && inMomentsView()) void loadMoments(true);
    else momentsNote("Abra a seção para carregar as fotos.");
  }
  function renderMoments(rows) {
    if(!rows.length) {
      momentsGrid.replaceChildren(text("p","moments-empty","Ainda não há fotos nesta página. Adicione o primeiro momento! ♡"));
      return;
    }
    const cards = rows.map(row => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "moment-card";
      btn.setAttribute("aria-label","Ampliar momento");
      const img = document.createElement("img");
      img.alt = "Fotografia compartilhada"; img.loading = "lazy"; img.decoding = "async";
      img.src = momentUrls.get(row.name);
      const date = new Date(row.created_at);
      const validDate = Number.isFinite(date.getTime());
      const label = validDate ? date.toLocaleDateString("pt-BR") : "Momento guardado";
      const dateNode = text("time","",label);
      if(validDate) dateNode.dateTime = date.toISOString();
      btn.append(img,dateNode);
      btn.addEventListener("click",() => {
        if(!member || !momentUrls.has(row.name)) return;
        momentsTrigger = btn;
        momentsLarge.src = momentUrls.get(row.name);
        el("moments-caption").textContent = label;
        if(typeof momentsModal.showModal === "function") momentsModal.showModal();
        else momentsModal.setAttribute("open","");
        momentsModal.querySelector(".modal-close").focus();
      });
      return btn;
    });
    momentsGrid.replaceChildren(...cards);
  }
  momentsModal.addEventListener("close",() => {
    momentsLarge.removeAttribute("src");
    momentsTrigger?.focus({preventScroll:true});
    momentsTrigger = null;
  });

  async function loadMoments(manual = false) {
    if(!member) return;
    if(momentsLoading) { momentsPending = true; return; }
    const token = generation, pageAtStart = momentsPage;
    momentsLoading = true; momentsButtons();
    if(manual || !momentsGrid.children.length) momentsNote("Carregando fotos...");
    const downloads = new Map();
    try {
      // Os arquivos têm nomes aleatórios e ficam na raiz do bucket.
      const {data,error} = await client.storage.from(momentsBucket).list("", {
        limit: MOMENTS_PAGE_SIZE + 1, offset: pageAtStart * MOMENTS_PAGE_SIZE,
        sortBy: {column:"created_at",order:"desc"}
      });
      if(!momentsActive(token)) return;
      if(error) throw error;
      const files = (data || []).filter(item => item.id && /\.jpg$/i.test(item.name));
      const rows = files.slice(0,MOMENTS_PAGE_SIZE);
      const same = rows.length === momentUrls.size && rows.every(row => momentUrls.has(row.name));
      if(!same || !momentsGrid.children.length) {
        const missing = rows.filter(row => !momentUrls.has(row.name));
        // Baixa com a sessão autenticada; não há URLs públicas nem links assinados.
        for(let i=0;i<missing.length;i+=3) {
          await Promise.allSettled(missing.slice(i,i+3).map(async row => {
            const {data:blob,error:failure} = await client.storage.from(momentsBucket).download(row.name);
            if(!momentsActive(token)) return;
            if(failure || !blob) return;
            downloads.set(row.name,window.URL.createObjectURL(blob));
          }));
          if(!momentsActive(token)) return;
        }
        const loaded = new Map();
        for(const row of rows) {
          const url = momentUrls.get(row.name) || downloads.get(row.name);
          if(url) {loaded.set(row.name,url);downloads.delete(row.name);}
        }
        closeMoment();
        for(const [name,url] of momentUrls) if(!loaded.has(name)) window.URL.revokeObjectURL(url);
        momentUrls = loaded;
        renderMoments(rows.filter(row => momentUrls.has(row.name)));
      }
      momentsHasNext = files.length > MOMENTS_PAGE_SIZE;
      if(rows.length > momentUrls.size) momentsNote("Algumas fotos não carregaram. Toque em Atualizar para tentar novamente.");
      else if(manual) momentsNote("Álbum atualizado.");
      else momentsNote("");
    } catch {
      if(momentsActive(token)) momentsNote("Não foi possível abrir o álbum. Confira a conexão e o bucket privado no Supabase.");
    } finally {
      for(const url of downloads.values()) window.URL.revokeObjectURL(url);
      if(momentsActive(token)) {
        momentsLoading = false; momentsButtons();
        if(momentsPending) {momentsPending = false;void loadMoments();}
      }
    }
  }
  async function toJpeg(file) {
    if(!file || !["image/jpeg","image/png","image/webp","image/heic","image/heif"].includes(file.type.toLowerCase()))
      throw new Error("Escolha uma fotografia JPEG, PNG ou WebP.");
    if(file.size > 25 * 1024 * 1024) throw new Error("A foto original ultrapassa 25 MB.");
    const objectUrl = window.URL.createObjectURL(file);
    let image;
    try {
      image = new Image();
      image.src = objectUrl;
      await image.decode();
      if(!image.naturalWidth || !image.naturalHeight) throw new Error("Foto inválida.");
      const scale = Math.min(1,1600 / Math.max(image.naturalWidth,image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1,Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1,Math.round(image.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      if(!ctx) throw new Error("Não foi possível processar a foto.");
      ctx.fillStyle = "#fff"; ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const blob = await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",0.84));
      if(!blob || blob.size > 5 * 1024 * 1024) throw new Error("Não foi possível reduzir o tamanho da foto.");
      return blob;
    } finally {
      window.URL.revokeObjectURL(objectUrl);
    }
  }
  async function uploadMoment(file) {
    if(!member || momentsUploading || !file) return;
    const token = generation;
    momentsUploading = true; momentsButtons();
    momentsNote("Preparando a fotografia...");
    try {
      let blob;
      try {blob = await toJpeg(file);}
      catch(err) {if(momentsActive(token)) momentsNote("Não foi possível preparar a foto. Tente uma imagem JPEG, PNG ou WebP de até 25 MB."); return;}
      if(!momentsActive(token)) return;
      momentsNote("Guardando a fotografia...");
      const filename = crypto.randomUUID() + ".jpg";
      const {error} = await client.storage.from(momentsBucket).upload(filename,blob,{
        contentType:"image/jpeg",upsert:false,cacheControl:"0"
      });
      if(!momentsActive(token)) return;
      if(error) throw error;
      // Volta à página mais recente sem apagar as demais fotos.
      while(momentsLoading && momentsActive(token)) await new Promise(r=>setTimeout(r,80));
      if(!momentsActive(token)) return;
      momentsPage = 0;
      await loadMoments();
      if(momentsActive(token)) momentsNote("Foto guardada no álbum! ♡");
    } catch {
      if(momentsActive(token)) momentsNote("Não foi possível enviar a foto. Confira a conexão e as permissões do Supabase.");
    } finally {
      if(momentsActive(token)) {momentsUploading = false;momentsButtons();}
    }
  }
  cameraButton.addEventListener("click",()=>cameraInput.click());
  galleryButton.addEventListener("click",()=>galleryInput.click());
  for(const input of [cameraInput,galleryInput]) input.addEventListener("change",() => {
    const file = input.files?.[0]; input.value = "";
    if(file) void uploadMoment(file);
  });
  el("moments-refresh").addEventListener("click",()=>loadMoments(true));
  momentsPrev.addEventListener("click",()=>{if(momentsPage>0 && !momentsLoading){momentsPage--;void loadMoments(true);}});
  momentsNext.addEventListener("click",()=>{if(momentsHasNext && !momentsLoading){momentsPage++;void loadMoments(true);}});
  if("IntersectionObserver" in window) {
    new IntersectionObserver(entries=>{
      momentsVisible = entries.some(entry=>entry.isIntersecting);
      if(inMomentsView() && momentsVisible && member && !momentsUploading && !momentsModal.open) void loadMoments();
    },{rootMargin:"200px"}).observe(el("momentos"));
  } else {
    momentsVisible = true;
  }
  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden && inMomentsView() && member && momentsVisible && !momentsUploading && !momentsModal.open) void loadMoments();
  });

  const showLocked = () => {
    generation++;
    member = null; reading = false;
    page = 1; totalPages = 1; followLatest = true; pendingLoad = false; navigation++;
    showPageInfo();
    if(timer !== null) clearInterval(timer);
    timer = null;
    open.hidden = true; locked.hidden = false;
    history.replaceChildren();
    lockMoments();
    field.value = ""; el("notes-count").textContent = "0 / 2000";
  };
  const busy = (button, value, normal, loading) => {
    button.disabled = value;
    button.textContent = value ? loading : normal;
  };
  const text = (tag, className, value) => {
    const node = document.createElement(tag);
    if(className) node.className = className;
    node.textContent = value;
    return node;
  };
  function render(rows) {
    if(!rows.length) {
      history.replaceChildren(text("p","note-empty","Ainda não há bilhetes por aqui. ♡"));
      return;
    }
    const cards = rows.map(row => {
      const card = document.createElement("article");
      card.className = "note-entry";
      card.dataset.author = row.author_name;
      const meta = document.createElement("div");
      meta.className = "note-meta";
      const date = new Date(row.created_at), time = text("time","",dateFormat.format(date));
      time.dateTime = date.toISOString();
      meta.append(text("strong","",row.author_name),time);
      card.append(meta,text("p","note-body",row.body));
      if(row.author_id === member.user_id) {
        const del = text("button","note-delete","Apagar meu bilhete");
        del.type = "button";
        del.addEventListener("click", async () => {
          if(!member || !confirm("Apagar este bilhete?")) return;
          const token = generation;
          del.disabled = true;
          try {
            const {error} = await client.from("caderninho_bilhetes").delete().eq("id",row.id);
            if(token !== generation) return;
            if(error) throw error;
            status("Bilhete apagado.");
            await loadNotes(true);
          } catch {
            if(token === generation) status("Não foi possível apagar o bilhete. Tente novamente.");
          } finally { del.disabled = false; }
        });
        card.append(del);
      }
      return card;
    });
    history.replaceChildren(...cards);
  }
  async function fetchPage(p) {
    const start = (p - 1) * PAGE_SIZE;
    return await client.from("caderninho_bilhetes")
      .select("id,author_id,author_name,body,created_at",{count:"exact"})
      .order("created_at",{ascending:true})
      .order("id",{ascending:true})
      .range(start,start + PAGE_SIZE - 1);
  }
  async function loadNotes(manual = false) {
    if(!member) return;
    if(reading) {pendingLoad = true; return;}
    const token = generation, nav = navigation;
    reading = true;
    try {
      let requested = page;
      let result = await fetchPage(requested);
      if(token !== generation || !member) return;
      if(nav !== navigation){pendingLoad = true;return;}
      if(result.error) throw result.error;
      let total = result.count ?? (result.data || []).length;
      let pages = Math.max(1,Math.ceil(total/PAGE_SIZE));
      // Se estiver na página mais recente, acompanhe automaticamente as novas páginas.
      // Se estiver lendo uma antiga, continue nela.
      let target = followLatest ? pages : Math.min(page,pages);
      if(target !== requested) {
        result = await fetchPage(target);
        if(token !== generation || !member) return;
        if(nav !== navigation){pendingLoad = true;return;}
        if(result.error) throw result.error;
        total = result.count ?? (result.data || []).length;
        pages = Math.max(1,Math.ceil(total/PAGE_SIZE));
        if(target > pages || (followLatest && target !== pages)) {
          page = Math.min(target,pages);pendingLoad = true;return;
        }
      }
      page = target;
      totalPages = pages;
      render(result.data || []);
      showPageInfo(total,(result.data || []).length);
      if(manual) status("Caderninho atualizado.");
    } catch {
      if(token === generation) status("Não foi possível sincronizar. Verifique a conexão e as regras do banco.");
    } finally {
      if(token === generation) {
        reading = false;
        if(pendingLoad) {pendingLoad = false;void loadNotes();}
      }
    }
  }
  function navigatePage(target) {
    if(!member || target < 1 || target > totalPages) return;
    navigation++;
    page = target;
    followLatest = page === totalPages;
    void loadNotes();
  }
  prev.addEventListener("click",()=>navigatePage(page - 1));
  next.addEventListener("click",()=>navigatePage(page + 1));
  async function showAccount(user) {
    showLocked();
    const token = ++generation;
    const {data,error} = await client.from("caderninho_membros")
      .select("user_id,display_name").eq("user_id",user.id).maybeSingle();
    if(token !== generation) return;
    if(error || !data) {
      await client.auth.signOut({scope:"local"});
      showLocked();
      status("Esta conta ainda não tem acesso ao caderninho. Confira a configuração do Supabase.");
      return;
    }
    member = data; page = 1; totalPages = 1; followLatest = true; pendingLoad = false; reading = false; navigation++;
    locked.hidden = true; open.hidden = false;
    showPageInfo();
    unlockMoments();
    el("notes-identity").textContent = "Olá, " + member.display_name + "! ♡";
    status("Conectado. Os bilhetes são atualizados a cada 5 segundos.");
    if(timer !== null) clearInterval(timer);
    timer = setInterval(() => {if(!document.hidden && inNotesView()) loadNotes();},5000);
    if(inNotesView()) await loadNotes();
  }
  field.addEventListener("input",()=>{el("notes-count").textContent = field.value.length + " / 2000";});
  if(!window.supabase || typeof window.supabase.createClient !== "function") {
    loginButton.disabled = true;
    status("Não foi possível carregar a conexão. Abra o site com internet e atualize.");
    return;
  }
  try {
    client = window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  } catch {
    loginButton.disabled = true;
    status("Não foi possível iniciar o Supabase. Confira a configuração.");
    return;
  }
  loginForm.addEventListener("submit",async event=>{
    event.preventDefault();
    if(loginButton.disabled) return;
    busy(loginButton,true,"Abrir meu caderninho ♡","Entrando...");
    status("");
    try {
      const {data,error} = await client.auth.signInWithPassword({email:el("notes-email").value.trim(),password:el("notes-password").value});
      el("notes-password").value = "";
      if(error || !data.user) {
        status("E-mail ou senha incorretos, ou conta não configurada.");
        return;
      }
      await showAccount(data.user);
    } catch {status("Não foi possível entrar. Verifique sua conexão ou as configurações.");}
    finally {
      el("notes-password").value = "";
      busy(loginButton,false,"Abrir meu caderninho ♡","Entrando...");
    }
  });
  sendForm.addEventListener("submit",async event=>{
    event.preventDefault();
    if(!member || sendButton.disabled) return;
    const body = field.value.trim();
    if(!body || body.length > 2000) {status("Escreva um bilhete de até 2.000 caracteres.");return;}
    const token = generation;
    busy(sendButton,true,"Enviar bilhete ♥","Enviando...");
    status("");
    try {
      const {error} = await client.from("caderninho_bilhetes").insert({body,author_name:member.display_name});
      if(token !== generation) return;
      if(error) throw error;
      field.value = ""; el("notes-count").textContent = "0 / 2000";
      status("Bilhete enviado! ♡");
      followLatest = true; navigation++;
      await loadNotes();
    } catch {if(token === generation) status("O bilhete não foi enviado. Confira a conexão e tente novamente.");}
    finally {busy(sendButton,false,"Enviar bilhete ♥","Enviando...");}
  });
  el("notes-refresh").addEventListener("click",()=>loadNotes(true));
  el("notes-signout").addEventListener("click",async ()=>{
    showLocked(); loginButton.disabled = true; status("Saindo...");
    try {await client.auth.signOut({scope:"local"});}
    finally {showLocked();loginButton.disabled = false;status("Você saiu do caderninho.");}
  });
  document.addEventListener("visibilitychange",()=>{if(!document.hidden && member && inNotesView())loadNotes();});
  // The letter and the private area are now screens in one document.
  document.addEventListener("sharedviewchange",()=>{
    if(!member || document.hidden) return;
    if(inNotesView()) void loadNotes();
    if(inMomentsView() && !momentsUploading && !momentsModal.open) void loadMoments();
  });
  // O Supabase guarda tokens da sessão no navegador, nunca a senha em texto.
  // Valide a sessão no servidor e confirme a associação à lista dos dois membros.
  async function restoreSession() {
    loginButton.disabled = true;
    status("Verificando sua sessão...");
    try {
      const {data,error} = await client.auth.getSession();
      if(error) throw error;
      if(!data.session) {status("");return;}
      const verified = await client.auth.getUser();
      if(verified.error || !verified.data.user) {
        await client.auth.signOut({scope:"local"});
        showLocked();status("Sua sessão expirou. Entre novamente.");
        return;
      }
      await showAccount(verified.data.user);
    } catch {
      status("Não foi possível recuperar sua sessão. Confira a conexão ou entre novamente.");
    } finally {loginButton.disabled = false;}
  }
  client.auth.onAuthStateChange((event,session)=>{
    if(event === "SIGNED_OUT") {showLocked();status("Você saiu do caderninho.");}
    else if(event === "SIGNED_IN" && member && session?.user?.id !== member.user_id) {
      showLocked();
      setTimeout(()=>{void restoreSession();},0);
    }
  });
  showPageInfo();
  void restoreSession();
})();
