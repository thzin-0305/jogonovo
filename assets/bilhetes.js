/* Caderninho compartilhado. A chave publishable identifica o projeto e não concede
   acesso por si só: as permissões são controladas pelas políticas SQL no Supabase. */
(() => {
  "use strict";
  const URL = "https://qojxuywittbcvxydrcnl.supabase.co";
  const KEY = "sb_publishable_2mkgxXcdYTeLihYVfsmfIg_JLyoqG09";
  const el = id => document.getElementById(id);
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
  const showLocked = () => {
    generation++;
    member = null; reading = false;
    page = 1; totalPages = 1; followLatest = true; pendingLoad = false; navigation++;
    showPageInfo();
    if(timer !== null) clearInterval(timer);
    timer = null;
    open.hidden = true; locked.hidden = false;
    history.replaceChildren();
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
    el("notes-identity").textContent = "Olá, " + member.display_name + "! ♡";
    status("Conectado. Os bilhetes são atualizados a cada 5 segundos.");
    if(timer !== null) clearInterval(timer);
    timer = setInterval(() => {if(!document.hidden && !document.getElementById("album").hidden) loadNotes();},5000);
    await loadNotes();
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
  document.addEventListener("visibilitychange",()=>{if(!document.hidden && member)loadNotes();});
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
