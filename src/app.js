(() => {
  'use strict';
  const { calculate, units, limits } = Quoteleaf;
  const $ = id => document.getElementById(id);
  const copy = {
    title:['Quote editor','编辑报价'], preview:['Client preview','客户预览'], editView:['Edit quote','编辑报价'],
    paper:['A4 · AUD','A4 · 澳元'], services:['Line items','服务明细'], details:['Quote details','报价信息'], notes:['Notes','备注'],
    reset:['Reset','重置'], open:['Open draft','打开草稿'], save:['Save draft','保存草稿'], print:['Print / PDF','打印 / PDF'],
    sample:['Sample','示例'], draft:['Draft','草稿'], business:['Business name','商家名称'], tagline:['Business description','商家简介'],
    contact:['Business contact','商家联系方式'], number:['Quote no.','报价编号'], issued:['Issued','报价日期'], valid:['Valid until','有效期至'],
    client:['Prepared for','客户姓名'], site:['Job location','服务地址'], label:['Description','服务或材料'], qty:['Qty','数量'],
    unit:['Unit','单位'], rate:['Rate','单价'], cost:['Unit cost','单位成本'], amount:['Amount','金额'], add:['Add item','添加项目'],
    remove:['Remove item','删除项目'], discount:['Discount','折扣率'], tax:['Tax','税率'], useTax:['Apply tax','计税'],
    customer:['Customer','客户'], company:['Your business','商家信息'], quote:['Quote','报价单'], terms:['Notes & terms','备注与条款'],
    noteHint:['Include what the price covers and how the client can accept.','写明报价范围及客户确认方式。'],
    costHint:['Enter selling rates and your costs per unit in AUD.','请输入以澳元计价的销售单价和单位成本。'],
    taxHint:['Tax applies after the discount. Set the rate for this job.','先扣除折扣再计税，请按本单需求设置税率。'],
    priv:['Private estimate','内部估算'], off:['Hidden on print','打印时隐藏'], costs:['Total cost','总成本'], profit:['Gross profit','毛利'], margin:['Margin','毛利率'],
    subtotal:['Subtotal','小计'], total:['Total','合计'], taxLine:['Tax','税费'], discountLine:['Discount','折扣'],
    secure:['Drafts include private costs. Share the printed PDF with your client.','草稿包含内部成本。请将打印生成的 PDF 发给客户。'],
    backup:['Save the JSON draft to keep your work.','请保存 JSON 草稿以保留更改。'],
    loaded:['Draft loaded.','草稿已载入。'], saved:['Private draft downloaded. Keep it for your records.','已下载含成本的内部草稿，请妥善保管。'],
    confirm:['Replace this draft? Any unsaved changes will be lost.','确定替换当前草稿？尚未保存的更改会丢失。'],
    fileError:['This file is not a valid Quoteleaf JSON draft.','请选择有效的 Quoteleaf JSON 草稿。'],
    blocked:['Complete the highlighted field to preview your quote.','请填写标记的字段后查看报价。'],
    invalid:['Check this field','请检查此项'], positive:['Enter 0.01 to 9,999.99.','请填写 0.01 至 9,999.99。'],
    priceError:['Enter 0 to 999,999.99 with up to two decimal places.','请填写 0 至 999,999.99，最多两位小数。'],
    percentError:['Enter 0 to 100 with up to two decimal places.','请填写 0 至 100，最多两位小数。'],
    dateError:['Choose a valid date on or after the issue date.','请填写不早于报价日期的有效日期。'],
    required:['Required.','此项必填。'], empty:['Item','项目'], unitInfo:['Unit cost stays private.','单位成本仅供内部参考。'],
    printHelp:['Choose Save as PDF in the print dialog.','可在打印对话框中选择另存为 PDF。'],
    choose:['Open a saved Quoteleaf JSON draft','打开 Quoteleaf JSON 草稿'], draftHelp:['Download JSON with internal costs','下载包含内部成本的 JSON 草稿'],
    hr:['hr','小时'], day:['day','天'], each:['each','件'], load:['load','车'], job:['job','次'], bag:['bag','袋']
  };
  let zh = location.hash === '#zh', tab = 'services', quote = structuredClone(sampleQuote), changed = false, dirty = false;
  const t = key => copy[key]?.[zh ? 1 : 0] ?? key;
  const esc = val => String(val).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = cents => (cents/100).toLocaleString('en-AU', {style:'currency', currency:'AUD'});
  const date = iso => new Date(iso+'T00:00:00Z').toLocaleDateString(zh?'zh-CN':'en-AU', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'});
  const paths = {
    reset:'M3 5v6h6 M3 11a9 9 0 1 1 2.5 7',
    open:'M3 19V5h7l2 3h9v3 M3 19h16l3-8H6z',
    save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
    print:'M6 8V3h12v5M6 17H3V8h18v9h-3 M6 14h12v7H6z M17 11h1',
    lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 15v2',
    eye:'M2 12Q12-4 22 12Q12 28 2 12Z M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    plus:'M5 12h14M12 5v14',
    trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
    info:'M12 7v.3M12 11v6M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0'
  };
  const icon = key => '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
  function field(k, type = 'text', index = -1) {
    const item = index >= 0;
    const name = item ? 'items.'+index+'.'+k : k;
    const val = (item ? quote.items[index] : quote)[k];
    const attributes = 'name="'+name+'" aria-label="'+t(k)+(item?' '+(index+1):'')+'"';
    if (k === 'unit') {
      return '<select '+attributes+'>'+units.map(u=>'<option value="'+u+'" '+(val===u?' selected':'')+'>'+t(u)+'</option>').join('')+'</select>';
    }
    if (k === 'notes') return '<textarea '+attributes+' maxlength="1000" rows="7">'+esc(val)+'</textarea>';
    const props = type==='decimal' ? 'inputmode="decimal" maxlength="11"' : 'type="'+type+'" maxlength="'+(limits[k]||10)+'"';
    return '<input '+attributes+' '+props+' value="'+esc(val)+'">';
  }
  function wrap(k) {
    return '<label>'+t(k)+field(k,['issued','valid'].includes(k)?'date':'text')+'</label>';
  }
  function pct(key) {
    return '<div class="pct">'+field(key,'decimal')+'<span>%</span></div>';
  }
  function renderForm() {
    const form = $('fields');
    document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab===tab));
    if (tab === 'services') {
      const keys = ['label','qty','unit','rate','cost'];
      const rows = quote.items.map((row,i) => '<div class="line">'+keys.map(k=>field(k,k==='label'?'text':'decimal',i)).join('')+
        '<button type="button" data-remove="'+i+'" aria-label="'+t('remove')+' '+(i+1)+'" '+(quote.items.length===1?'disabled':'')+'>'+icon('trash')+'</button></div>');
      form.innerHTML = '<div class="line columns">'+keys.map(k=>'<span>'+t(k)+'</span>').join('')+'</div>'+rows.join('')+
        '<button type="button" id="add" '+(rows.length===50?'disabled':'')+'>'+icon('plus')+t('add')+'</button>'+
        '<div class="adjust"><div class="adjust-row"><label for="discInput">'+t('discount')+'</label>'+pct('discount')+'</div>'+
        '<div class="adjust-row"><label class="switch"><input type="checkbox" name="useTax" '+(quote.useTax?'checked':'')+'><span></span>'+t('useTax')+'</label>'+pct('tax')+'</div></div>'+
        '<p class="muted">'+t('taxHint')+'</p>';
      form.elements.discount.id='discInput';
    } else if (tab === 'details') {
      form.innerHTML = '<div class="identity">'+['business','tagline','contact','client','site','number','issued','valid'].map(wrap).join('')+'</div>';
    } else {
      form.innerHTML = '<label>'+t('terms')+field('notes')+'</label><p class="muted">'+t('noteHint')+'</p>';
    }
    update();
  }
  function invalidField() {
    try { calculate(quote); return ''; } catch(e) { return e.message; }
  }
  function preview(r) {
    const q = quote;
    const entry = (key,value) => '<div><small>'+t(key)+'</small>'+esc(value)+'</div>';
    const tr = (label, value) => '<div><span>'+label+'</span><span>'+money(value)+'</span></div>';
    $('sheet').innerHTML = '<div class="mast"><div class="studio">'+esc(q.business)+'</div><div class="tagline">'+esc(q.tagline)+'</div><div class="contact">'+esc(q.contact)+'</div><img alt="" src="src/sprig.svg"></div>'+
      '<div class="meta"><div><small>'+t('client')+'</small><b>'+esc(q.client)+'</b><span>'+esc(q.site)+'</span></div>'+
      '<div class="dates">'+entry('number',q.number)+entry('issued',date(q.issued))+entry('valid',date(q.valid))+'</div></div>'+
      '<table><thead><tr>'+['label','qty','rate','amount'].map(k=>'<th>'+t(k)+'</th>').join('')+'</tr></thead><tbody>'+
      q.items.map((item,i)=>'<tr><td>'+esc(item.label)+'</td><td>'+Number(item.qty)+' '+t(item.unit)+'</td><td>'+money(r.lines[i].rate)+'</td><td>'+money(r.lines[i].amount)+'</td></tr>').join('')+
      '</tbody></table><div class="balance"><div class="subtotals">'+tr(t('subtotal'),r.subtotal)+
      (Number(q.discount)?tr(t('discountLine')+' ('+Number(q.discount)+'%)',-r.discount):'')+
      (q.useTax?tr(t('taxLine')+' ('+Number(q.tax)+'%)',r.tax):'')+'</div><div class="total"><span>'+t('total')+' <small>AUD</small></span>'+money(r.total)+'</div></div>'+
      (q.notes.trim()?'<div class="note"><small>'+t('terms')+'</small>'+esc(q.notes)+'</div>':'');
  }
  function update() {
    $('status').textContent = t(changed?'draft':'sample');
    const form = $('fields');
    const err = invalidField();
    const input = form.elements.namedItem(err);
    $('save').disabled=$('print').disabled=!!err;
    $('error').hidden=!err;
    form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
    if (form.elements.useTax) {
      form.elements.tax.disabled=!quote.useTax;
    }
    if (err) {
      const k=err.split('.').at(-1);
      const desc = {qty:'positive',rate:'priceError',cost:'priceError',discount:'percentError',tax:'percentError',valid:'dateError'}[k] || 'required';
      input?.setAttribute('aria-invalid','true');
      $('error').textContent=t(k)+' · '+t(desc);
      $('sheet').textContent=t('blocked');
      $('private').hidden=true;
      return;
    }
    const r=calculate(quote);
    preview(r);
    $('private').hidden=false;
    const stat = (key,num)=>'<div><span>'+t(key)+'</span><strong>'+num+'</strong></div>';
    $('private').innerHTML='<div class="private-title"><span>'+icon('lock')+t('priv')+'</span><span>'+t('off')+'</span></div>'+
      '<div class="stats">'+stat('costs',money(r.costs))+stat('profit',money(r.profit))+stat('margin',r.margin===null?'—':(r.margin*100).toFixed(1)+'%')+'</div>';
  }
  function paint() {
    document.documentElement.lang=zh?'zh-Hans':'en-AU';
    document.querySelectorAll('[data-label]').forEach(el => {
      el.innerHTML=(el.dataset.icon?icon(el.dataset.icon):'')+t(el.dataset.label);
    });
    $('lang').textContent=zh?'English':'中文';
    $('open').title=t('choose');
    $('print').title=t('printHelp');
    $('save').title=t('draftHelp');
    $('sheet').setAttribute('aria-label',t('quote'));
    $('tip').innerHTML=icon('info')+'<span>'+t('secure')+'</span>';
    renderForm();
  }
  function setView(client) {
    document.body.classList.toggle('client',client);
    $('editView').setAttribute('aria-pressed',!client);
    $('previewView').setAttribute('aria-pressed',client);
  }
  let timer;
  function notice(message) {
    clearTimeout(timer);
    $('notice').textContent=message;
    $('notice').hidden=false;
    timer=setTimeout(()=>$('notice').hidden=true,4000);
  }
  function replace(data,isDraft) {
    if (dirty && !confirm(t('confirm'))) return;
    quote=structuredClone(data);
    changed=isDraft;
    dirty=false;
    tab='services';
    setView(false);
    paint();
    if (isDraft) notice(t('loaded'));
  }
  $('lang').onclick=()=>{ zh=!zh; paint(); };
  $('editView').onclick=()=>setView(false);
  $('previewView').onclick=()=>setView(true);
  $('reset').onclick=()=>replace(sampleQuote,false);
  $('tabs').onclick=e=>{
    const target=e.target.closest('[data-tab]');
    if (!target) return;
    const err=invalidField();
    if (err) return $('fields').elements.namedItem(err)?.focus();
    tab=target.dataset.tab;
    renderForm();
  };
  $('fields').onsubmit=e=>e.preventDefault();
  $('fields').oninput=e=>{
    const input=e.target;
    const keys=input.name.split('.');
    if (keys.length===3) quote.items[keys[1]][keys[2]]=input.value;
    else quote[input.name]=input.type==='checkbox'?input.checked:input.value;
    if (input.name==='useTax' && !input.checked) {
      // Never hide a required correction in a disabled percentage field.
      if (!/^(?:\d{1,8}(?:\.\d{0,2})?|\.\d{1,2})$/.test(quote.tax) || Number(quote.tax)>100) {
        quote.tax='0';
        $('fields').elements.tax.value='0';
      }
    }
    changed=dirty=true;
    update();
  };
  $('fields').onclick=e=>{
    const button=e.target.closest('button');
    if (!button) return;
    if (button.id==='add') {
      if (quote.items.length>=50) return;
      quote.items.push({label:t('empty')+' '+(quote.items.length+1),qty:'1',unit:'each',rate:'0',cost:'0'});
    } else if (button.hasAttribute('data-remove') && quote.items.length>1) {
      quote.items.splice(Number(button.dataset.remove),1);
    } else return;
    changed=dirty=true;
    renderForm();
    if (button.id==='add') $('fields').elements.namedItem('items.'+(quote.items.length-1)+'.label').select();
  };
  $('print').onclick=()=>{ if (!invalidField()) window.print(); };
  $('open').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    const file=e.target.files[0];
    e.target.value='';
    if (!file) return;
    try {
      if (file.size>250000) throw new Error();
      const data=JSON.parse(await file.text());
      calculate(data);
      replace(data,true);
    } catch { notice(t('fileError')); }
  };
  $('save').onclick=()=>{
    if (invalidField()) return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(quote,null,2)],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='quoteleaf-'+quote.number.replace(/[^\p{L}\p{N}_-]/gu,'_')+'-private.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
    dirty=false;
    notice(t('saved'));
  };
  window.addEventListener('beforeunload',e=>{ if (dirty) {e.preventDefault(); e.returnValue=true;} });
  paint();
})();
