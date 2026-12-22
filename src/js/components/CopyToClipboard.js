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
      copied: false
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

  handleCopy = () => {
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

    return (
      <span
        className={containerClassName}
        title={title}
        style={{
          verticalAlign: 'top',
          display: rowHovered ? 'inline-block' : 'none'
        }}
      >
        <span
          style={{
            ...style,
            display
          }}
          onClick={this.handleCopy}
        >
          {this.getClippyIcon()}
        </span>
      </span>
    )
  }
}
