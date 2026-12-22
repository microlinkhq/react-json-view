import React from 'react'
import CopyToClipboard from './../CopyToClipboard'
import { Link } from './../icons'
import { getJsonPath } from './../../helpers/util'

// theme
import Theme from './../../themes/getStyle'

export default class extends React.PureComponent {
  constructor (props) {
    super(props)
    this.state = {
      hovered: false
    }
  }

  render () {
    const { props } = this
    const {
      parent_type: parentType,
      namespace,
      quotesOnKeys,
      indentWidth,
      theme,
      singleIndent,
      showComma,
      isLast,
      jsvRoot,
      enableClipboard,
      jsonPath
    } = props

    const displayName =
      props.name !== undefined && props.name !== null && props.name !== false
        ? props.name
        : ''
    const resolvedJsonPath =
      jsonPath || (Array.isArray(namespace) ? getJsonPath(namespace) : null)

    return (
      <div
        className='variable-row'
        onMouseEnter={() => this.setState({ hovered: true })}
        onMouseLeave={() => this.setState({ hovered: false })}
      >
        <span
          {...Theme(theme, 'object-name')}
          key={namespace}
          {...Theme(theme, 'objectKeyVal', {
            paddingLeft: indentWidth * singleIndent
          })}
        >
          <span className='object-key' title={resolvedJsonPath}>
            {quotesOnKeys && parentType !== 'array' && (
              <span style={{ verticalAlign: 'top' }}>"</span>
            )}
            <span>{displayName}</span>
            {quotesOnKeys && parentType !== 'array' && (
              <span style={{ verticalAlign: 'top' }}>"</span>
            )}
          </span>
          <span {...Theme(theme, 'colon')}>:</span>
        </span>
        <span {...Theme(theme, 'circularReference')}>[CIRCULAR REFERENCE]</span>
        {showComma && !isLast && !jsvRoot && (
          <span {...Theme(theme, 'comma')}>,</span>
        )}
        {enableClipboard && resolvedJsonPath
          ? (
            <CopyToClipboard
              rowHovered={this.state.hovered}
              src={resolvedJsonPath}
              copyText={resolvedJsonPath}
              clickCallback={false}
              title={`Copy path: ${resolvedJsonPath}`}
              containerClassName='copy-path-container'
              iconClassName='copy-path-icon'
              icon={Link}
              theme={theme}
              namespace={namespace || []}
            />
            )
          : null}
      </div>
    )
  }
}
