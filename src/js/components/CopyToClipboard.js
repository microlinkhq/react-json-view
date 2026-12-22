import React from 'react'

import { toType } from './../helpers/util'

// clipboard icon
import { Clippy } from './icons'

// theme
import Theme from './../themes/getStyle'

export default class extends React.PureComponent {
  constructor (props) {
    super(props)
    this.state = {
      copied: false,
      focused: false
    }
  }

  copiedTimer = null

  componentWillUnmount () {
    if (this.copiedTimer) {
      clearTimeout(this.copiedTimer)
      this.copiedTimer = null
    }
  }

  copyToClipboardFallback = textToCopy => {
    const textArea = document.createElement('textarea')
    textArea.value = textToCopy
    document.body.appendChild(textArea)
    textArea.select()
    document.execCommand('copy')
    document.body.removeChild(textArea)
  }

  handleFocus = () => {
    this.setState({ focused: true })
  }

  handleBlur = () => {
    this.setState({ focused: false })
  }

  handleCopy = e => {
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation()
    }
    const { clickCallback, src, namespace, copyText } = this.props

    const textToCopy =
      copyText !== undefined ? copyText : this.clipboardText(src)

    if (navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy).catch(() => {
        // Fallback for non-secure contexts (i.e. http)
        this.copyToClipboardFallback(textToCopy)
      })
    } else {
      // Fallback for old browsers and test environments
      this.copyToClipboardFallback(textToCopy)
    }

    this.copiedTimer = setTimeout(() => {
      this.setState({
        copied: false
      })
    }, 5500)

    this.setState({ copied: true }, () => {
      if (typeof clickCallback !== 'function') {
        return
      }

      clickCallback({
        src,
        namespace,
        name: namespace[namespace.length - 1]
      })
    })
  }

  getClippyIcon = () => {
    const { theme, icon: Icon = Clippy, iconClassName = 'copy-icon' } = this.props

    if (this.state.copied) {
      return (
        <span>
          <Icon className={iconClassName} {...Theme(theme, 'copy-icon')} />
          <span {...Theme(theme, 'copy-icon-copied')}>✔</span>
        </span>
      )
    }

    return <Icon className={iconClassName} {...Theme(theme, 'copy-icon')} />
  }

  clipboardValue = value => {
    const type = toType(value)
    switch (type) {
      case 'function':
      case 'regexp':
        return value.toString()
      default:
        return value
    }
  }

  clipboardText = value => {
    const clipboardValue = this.clipboardValue(value)

    if (typeof clipboardValue === 'string') {
      return clipboardValue
    }

    return JSON.stringify(clipboardValue, null, '  ')
  }

  render () {
    const {
      theme,
      hidden,
      rowHovered,
      containerClassName = 'copy-to-clipboard-container',
      title = 'Copy to clipboard'
    } = this.props
    const style = Theme(theme, 'copy-to-clipboard').style
    let display = 'inline'

    if (hidden) {
      display = 'none'
    }

    const isVisible = !hidden && Boolean(rowHovered || this.state.focused)
    const containerStyle = hidden
      ? { display: 'none' }
      : isVisible
        ? {
            verticalAlign: 'top',
            display: 'inline-block'
          }
        : {
            verticalAlign: 'top',
            display: 'inline-block',
            position: 'absolute',
            width: '1px',
            height: '1px',
            overflow: 'hidden',
            clip: 'rect(0, 0, 0, 0)',
            whiteSpace: 'nowrap',
            opacity: 0,
            pointerEvents: 'none'
          }

    return (
      <span
        className={containerClassName}
        title={title}
        style={containerStyle}
      >
        <button
          type='button'
          aria-label={title}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            margin: 0,
            font: 'inherit',
            color: 'inherit',
            lineHeight: 'inherit',
            ...style,
            display
          }}
          onClick={this.handleCopy}
          onFocus={this.handleFocus}
          onBlur={this.handleBlur}
        >
          {this.getClippyIcon()}
        </button>
      </span>
    )
  }
}
