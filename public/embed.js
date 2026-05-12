(function () {
  var script = document.currentScript || (function () {
    var scripts = document.getElementsByTagName('script')
    return scripts[scripts.length - 1]
  })()

  var slug     = script.getAttribute('data-form')
  var label    = script.getAttribute('data-label')    || 'Open form'
  var position = script.getAttribute('data-position') || 'bottom-right'
  var color    = script.getAttribute('data-color')    || '#facc15'
  var origin   = script.src ? script.src.replace(/\/embed\.js.*$/, '') : window.location.origin

  if (!slug) return

  function luminance(hex) {
    var r = parseInt(hex.slice(1, 3), 16)
    var g = parseInt(hex.slice(3, 5), 16)
    var b = parseInt(hex.slice(5, 7), 16)
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255
  }
  var textColor = luminance(color) > 0.5 ? '#000000' : '#ffffff'

  var posStyles = {
    'bottom-right':  'bottom:24px;right:24px;',
    'bottom-left':   'bottom:24px;left:24px;',
    'bottom-center': 'bottom:24px;left:50%;transform:translateX(-50%);',
  }
  var posStyle = posStyles[position] || posStyles['bottom-right']

  // Floating button
  var btn = document.createElement('button')
  btn.innerHTML = label
  btn.setAttribute('style',
    'position:fixed;' + posStyle +
    'background:' + color + ';' +
    'color:' + textColor + ';' +
    'border:none;border-radius:10px;' +
    'padding:12px 22px;font-size:14px;font-weight:700;' +
    'cursor:pointer;z-index:2147483646;' +
    'box-shadow:0 4px 24px rgba(0,0,0,0.25);' +
    'font-family:system-ui,-apple-system,sans-serif;' +
    'transition:opacity 0.2s,transform 0.2s;'
  )
  btn.addEventListener('mouseenter', function () { btn.style.opacity = '0.9'; btn.style.transform = (position === 'bottom-center' ? 'translateX(-50%) ' : '') + 'scale(1.04)' })
  btn.addEventListener('mouseleave', function () { btn.style.opacity = '1'; btn.style.transform = (position === 'bottom-center' ? 'translateX(-50%)' : '') })

  // Overlay + iframe lightbox
  var overlay = document.createElement('div')
  overlay.setAttribute('style',
    'display:none;position:fixed;inset:0;' +
    'background:rgba(0,0,0,0.65);backdrop-filter:blur(4px);' +
    'z-index:2147483647;align-items:center;justify-content:center;'
  )

  var box = document.createElement('div')
  box.setAttribute('style',
    'position:relative;width:min(680px,95vw);height:min(720px,90vh);' +
    'border-radius:16px;overflow:hidden;' +
    'box-shadow:0 24px 80px rgba(0,0,0,0.5);'
  )

  var closeBtn = document.createElement('button')
  closeBtn.innerHTML = '✕'
  closeBtn.setAttribute('style',
    'position:absolute;top:12px;right:12px;' +
    'background:rgba(0,0,0,0.5);color:#fff;border:none;' +
    'width:32px;height:32px;border-radius:50%;font-size:14px;' +
    'cursor:pointer;z-index:10;display:flex;align-items:center;justify-content:center;'
  )

  var iframe = document.createElement('iframe')
  iframe.setAttribute('src', origin + '/f/' + slug)
  iframe.setAttribute('frameborder', '0')
  iframe.setAttribute('style', 'width:100%;height:100%;border:none;')
  iframe.setAttribute('allow', 'clipboard-write')

  function open() {
    overlay.style.display = 'flex'
    document.body.style.overflow = 'hidden'
  }
  function close() {
    overlay.style.display = 'none'
    document.body.style.overflow = ''
  }

  btn.addEventListener('click', open)
  closeBtn.addEventListener('click', close)
  overlay.addEventListener('click', function (e) { if (e.target === overlay) close() })
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close() })

  box.appendChild(closeBtn)
  box.appendChild(iframe)
  overlay.appendChild(box)
  document.body.appendChild(btn)
  document.body.appendChild(overlay)
})()
