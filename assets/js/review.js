/* 团员评议自评材料领取 · 查询交互 */
(function () {
  'use strict';

  var DATA_URL = 'assets/data/people.json';
  var form = document.getElementById('searchForm');
  var input = document.getElementById('nameInput');
  var hint = document.getElementById('hint');
  var result = document.getElementById('result');
  var footMeta = document.getElementById('footMeta');

  var data = null;
  var byName = {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) {
    return String(s == null ? '' : s).replace(/[\s\u3000]+/g, '').replace(/同学$/, '').toLowerCase();
  }
  function fmtSize(b) {
    if (b >= 1048576) return (b / 1048576).toFixed(1) + ' MB';
    if (b >= 1024) return Math.round(b / 1024) + ' KB';
    return b + ' B';
  }
  function encPath(p) {
    return p.split('/').map(encodeURIComponent).join('/');
  }
  function extOf(name) {
    var m = /\.([a-zA-Z0-9]+)$/.exec(name);
    return m ? m[1].toLowerCase() : 'file';
  }
  function baseName(name) {
    return name.split('/').pop();
  }

  function render(p) {
    var n = p.fileCount;
    var total = p.files.reduce(function (a, f) { return a + (f.placeholder ? 0 : f.size); }, 0);
    var html = '';

    html += '<div class="who">';
    html += '<div><p class="eyebrow">已找到</p><h2>' + esc(p.name) + '</h2></div>';
    html += '<div class="stat">' + n + ' 个文件 · ' + fmtSize(total) + '</div>';
    html += '</div>';

    if (p.missing) {
      html += '<div class="alert warn"><b>暂未收到该同学的材料</b><p>' + esc(p.missingText) + '</p></div>';
    }
    if (p.placeholders && p.placeholders.length) {
      html += '<div class="alert info"><b>有 ' + p.placeholders.length + ' 个文件未上线</b><p>' +
        p.placeholders.map(function (x) { return esc(x.note); }).join('<br>') + '</p></div>';
    }

    html += '<a class="dl-all" href="' + esc(p.zip) + '" download="' + esc(p.name) + '-团员评议自评材料.zip">';
    html += '<span class="dl-ico" aria-hidden="true">↓</span>';
    html += '<span class="dl-txt"><b>打包下载全部材料</b><small>.zip · ' + fmtSize(p.zipSize) + ' · ' + n + ' 个文件</small></span>';
    html += '<span class="dl-arrow" aria-hidden="true">→</span>';
    html += '</a>';

    html += '<ul class="files">';
    p.files.forEach(function (f) {
      var ext = extOf(f.name);
      if (f.placeholder) {
        html += '<li class="file is-ph">' +
          '<span class="ext ext-' + esc(ext) + '">' + esc(ext.toUpperCase()) + '</span>' +
          '<span class="fmeta"><span class="fname">' + esc(f.name) + '</span>' +
          '<span class="fnote">暂未上线 · ' + fmtSize(f.size) + ' · 请联系班委或本人获取</span></span>' +
          '<span class="fstate">未上线</span>' +
          '</li>';
      } else {
        html += '<li class="file"><a href="files/' + esc(p.id) + '/' + encPath(f.name) + '" download="' + esc(baseName(f.name)) + '">' +
          '<span class="ext ext-' + esc(ext) + '">' + esc(ext.toUpperCase()) + '</span>' +
          '<span class="fmeta"><span class="fname">' + esc(f.name) + '</span>' +
          '<span class="fsize">' + fmtSize(f.size) + '</span></span>' +
          '<span class="fgo" aria-hidden="true">↓</span>' +
          '</a></li>';
      }
    });
    html += '</ul>';

    result.innerHTML = html;
    result.hidden = false;
    result.classList.remove('pop');
    void result.offsetWidth;
    result.classList.add('pop');

    if (result.scrollIntoView) {
      try { result.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
    }
  }

  function lookup() {
    var raw = input.value;
    var key = norm(raw);
    if (!key) {
      hint.textContent = '请先输入姓名。';
      hint.classList.add('err');
      result.hidden = true;
      return;
    }
    if (!data) {
      hint.textContent = '数据还在加载，请稍候再试。';
      return;
    }
    var p = byName[key];
    if (!p) {
      hint.textContent = '没有找到「' + raw.trim() + '」，请检查姓名是否输入正确。';
      hint.classList.add('err');
      result.hidden = true;
      return;
    }
    hint.textContent = '';
    hint.classList.remove('err');
    render(p);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    lookup();
  });
  input.addEventListener('input', function () {
    hint.classList.remove('err');
  });

  fetch(DATA_URL, { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) {
      data = d;
      d.people.forEach(function (p) { byName[norm(p.name)] = p; });
      if (footMeta) footMeta.textContent = '共 ' + d.peopleCount + ' 位同学 · 更新于 ' + d.updated;
    })
    .catch(function () {
      hint.textContent = '数据加载失败，请刷新重试。';
      hint.classList.add('err');
    });
})();
