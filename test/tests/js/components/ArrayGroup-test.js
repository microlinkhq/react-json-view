import React from 'react'
import { render, shallow, mount } from 'enzyme'
import { expect } from 'chai'

import ArrayGroup from './../../../../src/js/components/ArrayGroup'
import JsonObject from './../../../../src/js/components/DataTypes/Object'
import JsonString from './../../../../src/js/components/DataTypes/String'

describe('<ArrayGroup />', function () {
  const largeArray = new Array(15).fill('test')

  it('ArrayGroup mount', function () {
    const wrapper = render(
      <ArrayGroup
        groupArraysAfterLength={5}
        namespace='test'
        name='test'
        src={largeArray}
        theme='rjv-default'
        jsvRoot={false}
        indentWidth={4}
      />
    )

    expect(wrapper.find('.array-group').length).to.equal(3)
  })

  it('ArrayGroup expands and collapses', function () {
    const wrapper = shallow(
      <ArrayGroup
        groupArraysAfterLength={5}
        namespace={['test']}
        name='test'
        src={largeArray}
        theme='rjv-default'
        jsvRoot={false}
        indentWidth={4}
      />
    )

    wrapper.find('.array-group-brace').first().simulate('click')

    expect(wrapper.state().expanded[0]).to.equal(true)

    wrapper
      .find('.array-group')
      .first()
      .find('.icon-container')
      .simulate('click')

    expect(wrapper.state().expanded[0]).to.equal(false)
  })

  it('ArrayGroup displays arrays on expansion', function () {
    const wrapper = mount(
      <ArrayGroup
        groupArraysAfterLength={5}
        namespace={['test']}
        name='test'
        src={largeArray}
        theme='rjv-default'
        jsvRoot={false}
        indentWidth={4}
      />
    )

    wrapper.setState({ expanded: { 0: true } })

    expect(wrapper.find(JsonObject).length).to.equal(1)

    expect(wrapper.find(JsonObject).find(JsonString).length).to.equal(5)
  })

  it('ArrayGroup paginates groups accurately', function () {
    const testArray = new Array(17).fill('test')

    const wrapper = mount(
      <ArrayGroup
        groupArraysAfterLength={5}
        namespace={['test']}
        name='test'
        src={testArray}
        theme='rjv-default'
        jsvRoot={false}
        indentWidth={4}
      />
    )

    expect(wrapper.find('.array-group').length).to.equal(4)

    wrapper.setState({ expanded: { 3: true } })

    expect(
      wrapper.find('.array-group').last().find(JsonString).length
    ).to.equal(2)
  })

  it('ArrayGroup renders at root', function () {
    const wrapper = render(
      <ArrayGroup
        groupArraysAfterLength={5}
        namespace={['test']}
        name='test'
        src={largeArray}
        theme='rjv-default'
        jsvRoot
        indentWidth={4}
      />
    )

    expect(wrapper.find('.array-group').length).to.equal(3)
  })

  it('ArrayGroup should call onSelect when clicking object key', function () {
    const src = new Array(6).fill('test')
    let selected = null
    const wrapper = mount(
      <ArrayGroup
        groupArraysAfterLength={5}
        namespace={['root', 'items']}
        name='items'
        src={src}
        theme='rjv-default'
        jsvRoot={false}
        indentWidth={4}
        onSelect={data => {
          selected = data
        }}
      />
    )

    wrapper.find('.object-key').first().simulate('click')

    expect(selected).to.deep.equal({
      name: 'items',
      value: src,
      type: 'array',
      namespace: []
    })
  })

  it('ArrayGroup shows object-size ranges for collapsed groups', function () {
    const groupSize = 100
    const cases = [
      { length: 222, expected: ['0 - 99', '100 - 199', '200 - 221'] },
      { length: 199, expected: ['0 - 99', '100 - 199'] },
      { length: 101, expected: ['0 - 99', '100 - 100'] }
    ]

    cases.forEach(({ length, expected }) => {
      const src = new Array(length).fill('test')
      const wrapper = render(
        <ArrayGroup
          groupArraysAfterLength={groupSize}
          namespace={['test']}
          name='test'
          src={src}
          theme='rjv-default'
          jsvRoot={false}
          indentWidth={4}
        />
      )

      const labels = wrapper.find('.object-size')
      expect(labels).to.have.length(expected.length)

      expected.forEach((range, i) => {
        const actual = labels
          .eq(i)
          .text()
          .replace(/\s+/g, ' ')
          .trim()

        expect(actual).to.equal(range)
      })
    })
  })

  it('ArrayGroup uses nested group own offset for child paths', function () {
    const nested = ['inner0', 'inner1', 'inner2']
    const outer = ['a', 'b', nested]
    const wrapper = mount(
      <ArrayGroup
        groupArraysAfterLength={2}
        namespace={['root']}
        name={false}
        src={outer}
        jsonPath='$'
        displayArrayKey
        enableClipboard
        theme='rjv-default'
        jsvRoot
        indentWidth={4}
      />
    )

    try {
      wrapper
        .find('.array-group')
        .at(1)
        .find('.array-group-brace')
        .simulate('click')
      wrapper
        .find(ArrayGroup)
        .at(1)
        .find('.array-group-brace')
        .first()
        .simulate('click')

      expect(wrapper.find('[title="$[2][0]"]').hostNodes().length).to.be.above(
        0
      )
      expect(wrapper.find('[title="$[2][2]"]').hostNodes()).to.have.length(0)
    } finally {
      wrapper.unmount()
    }
  })

  it('ArrayGroup provides hover state to VariableMeta copy-path control', function () {
    const wrapper = mount(
      <ArrayGroup
        groupArraysAfterLength={2}
        namespace={['root', 'items']}
        name='items'
        src={[1, 2, 3]}
        jsonPath='$.items'
        enableClipboard
        theme='rjv-default'
        jsvRoot={false}
        indentWidth={4}
      />
    )

    try {
      expect(
        wrapper.find('.copy-path-container').first().prop('style').opacity
      ).to.equal(0)

      wrapper.find('.object-key-val').first().simulate('mouseEnter')
      expect(
        wrapper.find('.copy-path-container').first().prop('style').opacity
      ).to.equal(undefined)

      wrapper.find('.object-key-val').first().simulate('mouseLeave')
      expect(
        wrapper.find('.copy-path-container').first().prop('style').opacity
      ).to.equal(0)
    } finally {
      wrapper.unmount()
    }
  })
})
