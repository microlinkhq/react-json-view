import React from 'react'
import { shallow } from 'enzyme'
import { expect } from 'chai'

import CopyToClipboard from './../../../../src/js/components/CopyToClipboard'
import { Link } from './../../../../src/js/components/icons'

function copyToClipboard (src, clickCallback) {
  const copied = []
  const { clipboard } = global.navigator

  global.navigator.clipboard = {
    writeText: textToCopy => {
      copied.push(textToCopy)
      return Promise.resolve()
    }
  }

  const wrapper = shallow(
    <CopyToClipboard
      src={src}
      namespace={['root']}
      theme='rjv-default'
      clickCallback={clickCallback}
      hidden={false}
    />
  )

  try {
    wrapper.find('.copy-to-clipboard-container').childAt(0).simulate('click')
  } finally {
    wrapper.unmount()
    global.navigator.clipboard = clipboard
  }

  return copied
}

describe('<CopyToClipboard />', function () {
  it('CopyToClipboard clipboard should exist', function () {
    const wrapper = shallow(
      <CopyToClipboard
        src={{ test: true }}
        theme='rjv-default'
        clickCallback
        hidden={false}
      />
    )
    expect(wrapper.find('.copy-to-clipboard-container')).to.have.length(1)
  })

  it('CopyToClipboard clipboard should be hidden', function () {
    const wrapper = shallow(
      <CopyToClipboard
        src={{ test: true }}
        theme='rjv-default'
        clickCallback
        hidden
      />
    )
    // not sure how to test css attribute
    expect(wrapper.find('.copy-to-clipboard-container')).to.have.length(1)
  })

  it('CopyToClipboard copies a string without quotes', function () {
    expect(copyToClipboard('a string')).to.deep.equal(['a string'])
  })

  it('CopyToClipboard copies an object as JSON', function () {
    expect(copyToClipboard({ test: true })).to.deep.equal([
      JSON.stringify({ test: true }, null, '  ')
    ])
  })

  it('CopyToClipboard copies an array as JSON', function () {
    expect(copyToClipboard(['a string', 1])).to.deep.equal([
      JSON.stringify(['a string', 1], null, '  ')
    ])
  })

  it('CopyToClipboard copies a number as JSON', function () {
    expect(copyToClipboard(1)).to.deep.equal(['1'])
  })

  it('CopyToClipboard copies a boolean as JSON', function () {
    expect(copyToClipboard(true)).to.deep.equal(['true'])
  })

  it('CopyToClipboard copies null as JSON', function () {
    expect(copyToClipboard(null)).to.deep.equal(['null'])
  })

  it('CopyToClipboard copies a function as source text', function () {
    const noop = function () {}
    expect(copyToClipboard(noop)).to.deep.equal([noop.toString()])
  })

  it('CopyToClipboard copies a regexp as source text', function () {
    expect(copyToClipboard(/pattern/g)).to.deep.equal(['/pattern/g'])
  })

  it('CopyToClipboard passes a string value to clickCallback as src', function () {
    const calls = []
    copyToClipboard('a string', copy => calls.push(copy))
    expect(calls).to.deep.equal([
      { src: 'a string', namespace: ['root'], name: 'root' }
    ])
  })

  it('CopyToClipboard supports custom copyText, classes, title, and icon', function () {
    const copied = []
    const { clipboard } = global.navigator
    global.navigator.clipboard = {
      writeText: textToCopy => {
        copied.push(textToCopy)
        return Promise.resolve()
      }
    }

    const wrapper = shallow(
      <CopyToClipboard
        src='$.a[0]'
        copyText='$.a[0]'
        namespace={['root', 'a', '0']}
        theme='rjv-default'
        clickCallback={false}
        containerClassName='copy-path-container'
        iconClassName='copy-path-icon'
        title='Copy path: $.a[0]'
        icon={Link}
        hidden={false}
      />
    )

    try {
      const container = wrapper.find('.copy-path-container')
      expect(container).to.have.length(1)
      expect(container.prop('title')).to.equal('Copy path: $.a[0]')
      const button = container.find('button')
      expect(button).to.have.length(1)
      expect(button.prop('type')).to.equal('button')
      expect(button.prop('aria-label')).to.equal('Copy path: $.a[0]')
      expect(wrapper.find('.copy-path-icon')).to.have.length(1)
      button.simulate('click')
      expect(copied).to.deep.equal(['$.a[0]'])
    } finally {
      wrapper.unmount()
      global.navigator.clipboard = clipboard
    }
  })

  it('CopyToClipboard stays focusable and becomes visible on focus and blur', function () {
    const wrapper = shallow(
      <CopyToClipboard
        src='$.a'
        copyText='$.a'
        namespace={['root', 'a']}
        theme='rjv-default'
        clickCallback={false}
        containerClassName='copy-path-container'
        title='Copy path: $.a'
        rowHovered={false}
        hidden={false}
      />
    )

    let container = wrapper.find('.copy-path-container')
    expect(container.prop('style').display).to.not.equal('none')
    expect(container.prop('style').opacity).to.equal(0)

    container.find('button').simulate('focus')
    container = wrapper.find('.copy-path-container')
    expect(container.prop('style').display).to.equal('inline-block')
    expect(container.prop('style').opacity).to.equal(undefined)

    container.find('button').simulate('blur')
    container = wrapper.find('.copy-path-container')
    expect(container.prop('style').opacity).to.equal(0)
  })
})
