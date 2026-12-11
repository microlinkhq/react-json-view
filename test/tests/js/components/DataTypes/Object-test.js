import React from 'react'
import { unstable_batchedUpdates as batchedUpdates } from 'react-dom'
import { shallow, render, mount } from 'enzyme'
import { expect } from 'chai'

import JsonObject from './../../../../../src/js/components/DataTypes/Object'

describe('<JsonObject />', function () {
  const rjvId = 1

  for (const src of [{ branch: { leaf: true } }, { branch: [true] }]) {
    const type = Array.isArray(src.branch) ? 'array' : 'object'
    it(`preserves ${type} collapse during parent hover`, function () {
      const wrapper = mount(
        <JsonObject
          src={src}
          namespace={['root']}
          rjvId={`batched-hover-${type}`}
          theme='rjv-default'
          indentWidth={1}
          depth={0}
          collapsed={false}
        />
      )
      try {
        const branch = () => wrapper.find(JsonObject).filter({ name: 'branch' })
        expect(branch().find('.object-content')).to.have.length(1)

        batchedUpdates(() => {
          wrapper.find('.object-key-val').first().simulate('mouseEnter')
          branch().find('.icon-container').first().simulate('click')
        })
        wrapper.update()

        expect(branch().find('.object-content')).to.have.length(0)
        expect(branch().find('.collapsed-icon').hostNodes()).to.have.length(1)
        branch().find('.icon-container').first().simulate('click')
        expect(branch().find('.object-content')).to.have.length(1)
      } finally {
        wrapper.unmount()
      }
    })
  }

  for (const namespace of [
    ['other', 'branch'],
    ['root', 'nested', 'branch']
  ]) {
    it(`restores cached state for ${namespace.join('.')}`, function () {
      const src = { leaf: true }
      const wrapper = mount(
        <JsonObject
          src={src}
          namespace={['root', 'branch']}
          name='branch'
          rjvId={`namespace-change-${namespace.join('.')}`}
          theme='rjv-default'
          indentWidth={1}
          depth={1}
          collapsed={false}
        />
      )
      try {
        wrapper.find('.icon-container').first().simulate('click')
        expect(wrapper.find('.object-content')).to.have.length(0)

        wrapper.setProps({ namespace: ['root', 'branch'], src: { ...src } })
        expect(wrapper.find('.object-content')).to.have.length(0)

        wrapper.setProps({ namespace })
        expect(wrapper.find('.object-content')).to.have.length(1)

        wrapper.setProps({ namespace: ['root', 'branch'] })
        expect(wrapper.find('.object-content')).to.have.length(0)
      } finally {
        wrapper.unmount()
      }
    })
  }

  it('updates the collapse rule for the same path', function () {
    const wrapper = mount(
      <JsonObject
        src={{ leaf: true }}
        namespace={['collapse-rule']}
        rjvId='collapse-rule-update'
        theme='rjv-default'
        indentWidth={1}
        depth={0}
        collapsed={false}
        shouldCollapse={false}
      />
    )
    try {
      expect(wrapper.find('.object-content')).to.have.length(1)
      wrapper.setProps({
        namespace: ['collapse-rule'],
        shouldCollapse: () => true
      })
      expect(wrapper.find('.object-content')).to.have.length(0)
      wrapper.setProps({
        namespace: ['collapse-rule'],
        shouldCollapse: () => false
      })
      expect(wrapper.find('.object-content')).to.have.length(1)
    } finally {
      wrapper.unmount()
    }
  })

  it('Object component should have a data type label', function () {
    const src = {
      test: true
    }
    const wrapper = shallow(
      <JsonObject
        src={src}
        namespace={['root']}
        rjvId={rjvId}
        theme='rjv-default'
        indentWidth={1}
        depth={1}
        displayDataTypes
        type='object'
      />
    )
    expect(wrapper.find('.object-key-val')).to.have.length(1)
  })

  it('Object mount, multiple data type labels', function () {
    const src = {
      bool: true, // should have label
      int: 5, // should have label
      str: 'test', // should have label
      nan: NaN,
      null: null,
      undefined,
      func: function () {}, // should have label
      float: 1.325, // should have label
      arr: [
        1, // should have label
        2 // should have label
      ],
      obj: {
        test: true // should have label
      },
      empty_arr: [],
      empty_obj: {}
    }
    const wrapper = render(
      <JsonObject
        src={src}
        namespace={['root']}
        rjvId={rjvId}
        theme='rjv-default'
        indentWidth={1}
        depth={1}
        collapsed={false}
        displayDataTypes
        type='object'
      />
    )
    expect(wrapper.find('.data-type-label')).to.have.length(8)
  })

  it('Object mount, no data type labels when collapsed', function () {
    const src = {
      bool: true, // should have label
      int: 5, // should have label
      str: 'test', // should have label
      nan: NaN,
      null: null,
      undefined,
      func: function () {}, // should have label
      float: 1.325, // should have label
      arr: [
        1, // should have label
        2 // should have label
      ],
      obj: {
        test: true // should have label
      }
    }
    const wrapper = render(
      <JsonObject
        src={src}
        namespace={['root']}
        rjvId={rjvId}
        theme='rjv-default'
        indentWidth={1}
        depth={1}
        displayDataTypes
        collapsed
        type='object'
      />
    )
    expect(wrapper.find('.data-type-label')).to.have.length(0)
  })

  it('Array mount expanded', function () {
    const src = {
      arr1: [{ arr2: ['test'] }]
    }
    const wrapper = render(
      <JsonObject
        src={src}
        namespace={['arr_test']}
        name='test'
        rjvId={rjvId}
        theme='rjv-default'
        indentWidth={1}
        collapsed={false}
        depth={1}
        displayDataTypes
        type='array'
      />
    )
    expect(wrapper.find('.expanded-icon')).to.have.length(4)
    expect(wrapper.find('.collapsed-icon')).to.have.length(0)
  })

  it('Array mount collapsed', function () {
    const src = {
      arr1: [{ arr2: ['test'] }]
    }
    const wrapper = render(
      <JsonObject
        src={src}
        namespace={['arr_test']}
        name='test'
        rjvId={rjvId}
        theme='rjv-default'
        collapsed
        indentWidth={1}
        depth={1}
        type='array'
      />
    )
    expect(wrapper.find('.expanded-icon')).to.have.length(0)
    expect(wrapper.find('.collapsed-icon')).to.have.length(1)
  })

  it('Array mount collapsed circle', function () {
    const src = {
      arr1: [{ arr2: ['test'] }]
    }
    const wrapper = render(
      <JsonObject
        src={src}
        namespace={['arr_test']}
        name='test'
        rjvId={rjvId}
        theme='rjv-default'
        collapsed
        indentWidth={1}
        depth={1}
        type='array'
      />
    )
    expect(wrapper.find('.expanded-icon')).to.have.length(0)
    expect(wrapper.find('.collapsed-icon')).to.have.length(1)
  })

  it('Array mount collapsed square', function () {
    const src = {
      arr1: [{ arr2: ['test'] }]
    }
    const wrapper = render(
      <JsonObject
        src={src}
        namespace={['arr_test']}
        name='test'
        rjvId={rjvId}
        theme='rjv-default'
        collapsed
        indentWidth={1}
        depth={1}
        iconStyle='square'
        type='array'
      />
    )
    expect(wrapper.find('.expanded-icon')).to.have.length(0)
    expect(wrapper.find('.collapsed-icon')).to.have.length(1)
  })

  it('Array mount collapsed triangle', function () {
    const src = {
      arr1: [{ arr2: ['test'] }]
    }
    const wrapper = render(
      <JsonObject
        src={src}
        namespace={['arr_test']}
        name='test'
        rjvId={rjvId}
        theme='rjv-default'
        collapsed
        indentWidth={1}
        depth={1}
        iconStyle='triangle'
        type='array'
      />
    )
    expect(wrapper.find('.expanded-icon')).to.have.length(0)
    expect(wrapper.find('.collapsed-icon')).to.have.length(1)
  })

  it('non-empty object should be expanded', function () {
    const src = { test: true }

    const wrapper = shallow(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        collapsed={false}
      />
    )
    expect(wrapper.state('expanded')).to.equal(true)
  })

  it('empty object should not be expanded', function () {
    const src = {}

    const wrapper = shallow(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        rjvId={rjvId}
        collapsed={false}
      />
    )
    expect(wrapper.state('expanded')).to.equal(false)
  })

  it('non-empty array should be expanded', function () {
    const src = [1, 2, 3]

    const wrapper = shallow(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        rjvId={rjvId}
        collapsed={false}
      />
    )
    expect(wrapper.state('expanded')).to.equal(true)
  })

  it('Object should call onSelect when clicking key for object values', function () {
    const src = {}
    let selected = null

    const wrapper = mount(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root', 'settings']}
        name='settings'
        rjvId={rjvId}
        collapsed={false}
        indentWidth={1}
        onSelect={data => {
          selected = data
        }}
      />
    )

    wrapper.find('.object-key').first().simulate('click')

    expect(selected).to.deep.equal({
      name: 'settings',
      value: src,
      type: 'object',
      namespace: []
    })
  })

  it('Object should call onSelect when clicking key for array values', function () {
    const src = []
    let selected = null

    const wrapper = mount(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root', 'items']}
        name='items'
        type='array'
        rjvId={rjvId}
        collapsed={false}
        indentWidth={1}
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

  it('empty array should not be expanded', function () {
    const src = []

    const wrapper = shallow(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        collapsed={false}
        indentWidth={1}
      />
    )
    expect(wrapper.state('expanded')).to.equal(false)
  })

  it('non-empty array should have ellipsis', function () {
    const src = [1, 2, 3]

    const wrapper = render(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        rjvId={rjvId}
        collapsed
        indentWidth={1}
      />
    )

    expect(wrapper.find('.node-ellipsis')).to.have.length(1)
  })

  it('empty array should not have ellipsis', function () {
    const src = []

    const wrapper = render(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        rjvId={rjvId}
        collapsed
        indentWidth={1}
      />
    )

    expect(wrapper.find('.node-ellipsis')).to.have.length(0)
  })

  it('should collapse at shouldCollapse logic', function () {
    const src = { prop1: 1, prop2: 2, prop3: 3 }

    const wrapper = shallow(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        collapsed={false}
        shouldCollapse={() => true}
      />
    )

    expect(wrapper.state('expanded')).to.equal(false)
  })

  it('should expand based on shouldCollapse logic', function () {
    const src = { prop1: 1, prop2: 2, prop3: 3 }

    const wrapper = shallow(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        collapsed={false}
        shouldCollapse={() => false}
        indentWidth={1}
      />
    )

    expect(wrapper.state('expanded')).to.equal(true)
  })
  it('sort object keys', () => {
    const src = {
      d: 'd',
      b: 'b',
      a: 'a',
      c: 'c'
    }

    const wrapper = render(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        sortKeys
        collapsed={false}
        shouldCollapse={() => false}
        quotesOnKeys
        indentWidth={1}
      />
    )
    expect(wrapper.text()).to.equal('"":{"a":"a""b":"b""c":"c""d":"d"}')
  })

  it('do not sort object keys', () => {
    const src = {
      d: 'd',
      b: 'b',
      a: 'a',
      c: 'c'
    }

    const wrapper = render(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        collapsed={false}
        shouldCollapse={() => false}
        quotesOnKeys
        indentWidth={1}
      />
    )
    expect(wrapper.text()).to.equal('"":{"d":"d""b":"b""a":"a""c":"c"}')
  })

  it('Object should show comma when showComma is true and not last element', function () {
    const src = {
      prop1: 1,
      prop2: 2
    }

    const wrapper = shallow(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        rjvId={rjvId}
        showComma
        isLast={false}
        collapsed={false}
        indentWidth={1}
        depth={1}
        type='object'
      />
    )
    expect(
      wrapper.find('span').someWhere(node => node.text() === ',')
    ).to.equal(true)
  })

  it('Object should not show comma when showComma is false', function () {
    const src = {
      prop1: 1,
      prop2: 2
    }

    const wrapper = shallow(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        rjvId={rjvId}
        showComma={false}
        isLast={false}
        collapsed={false}
        indentWidth={1}
        depth={1}
        type='object'
      />
    )
    expect(
      wrapper.find('span').someWhere(node => node.text() === ',')
    ).to.equal(false)
  })

  it('Object should not show comma when isLast is true', function () {
    const src = {
      prop1: 1,
      prop2: 2
    }

    const wrapper = shallow(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        rjvId={rjvId}
        showComma
        isLast
        collapsed={false}
        indentWidth={1}
        depth={1}
        type='object'
      />
    )
    expect(
      wrapper.find('span').someWhere(node => node.text() === ',')
    ).to.equal(false)
  })

  it('Object should not show comma when jsvRoot is true', function () {
    const src = {
      prop1: 1,
      prop2: 2
    }

    const wrapper = shallow(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        rjvId={rjvId}
        showComma
        isLast={false}
        jsvRoot
        collapsed={false}
        indentWidth={1}
        depth={1}
        type='object'
      />
    )
    expect(
      wrapper.find('span').someWhere(node => node.text() === ',')
    ).to.equal(false)
  })

  for (const type of ['object', 'array']) {
    const src = type === 'array' ? [1, 2] : { prop1: 1, prop2: 2 }

    it(`expanded ${type} renders meta data next to the opening brace`, function () {
      const wrapper = render(
        <JsonObject
          src={src}
          theme='rjv-default'
          namespace={['root']}
          rjvId={rjvId}
          type={type}
          showComma
          isLast={false}
          collapsed={false}
          displayObjectSize
          enableClipboard
          indentWidth={1}
          depth={1}
        />
      )
      const html = wrapper.html()
      const metaIndex = html.indexOf('object-meta-data')
      expect(wrapper.find('.object-meta-data')).to.have.length(1)
      expect(metaIndex).to.be.above(-1)
      expect(metaIndex).to.be.below(html.indexOf('object-content'))
    })

    it(`collapsed ${type} renders meta data after the closing brace`, function () {
      const wrapper = render(
        <JsonObject
          src={src}
          theme='rjv-default'
          namespace={['root']}
          rjvId={rjvId}
          type={type}
          showComma
          isLast={false}
          collapsed
          displayObjectSize
          enableClipboard
          indentWidth={1}
          depth={1}
        />
      )
      const html = wrapper.html()
      expect(wrapper.find('.object-meta-data')).to.have.length(1)
      expect(html.indexOf('object-meta-data')).to.be.above(
        html.indexOf(type === 'array' ? ']' : '}')
      )
    })
  }

  it('array group child renders meta data next to the opening brace', function () {
    const wrapper = render(
      <JsonObject
        src={[1, 2]}
        theme='rjv-default'
        namespace={['root']}
        rjvId={rjvId}
        type='array'
        parent_type='array_group'
        collapsed={false}
        displayObjectSize
        indentWidth={1}
        depth={0}
      />
    )
    const html = wrapper.html()
    expect(wrapper.find('.object-meta-data')).to.have.length(1)
    expect(html.indexOf('object-meta-data')).to.be.below(
      html.indexOf('object-content')
    )
  })

  it('collapsed array group child renders meta data after the closing brace', function () {
    const wrapper = render(
      <JsonObject
        src={[1, 2]}
        theme='rjv-default'
        namespace={['root']}
        rjvId={rjvId}
        type='array'
        parent_type='array_group'
        collapsed
        displayObjectSize
        indentWidth={1}
        depth={0}
      />
    )
    const html = wrapper.html()
    expect(wrapper.find('.object-meta-data')).to.have.length(1)
    expect(html.indexOf('object-meta-data')).to.be.above(html.indexOf(']'))
  })

  it('Object should show circular reference component', function () {
    const src = {
      prop1: 1,
      prop2: 2
    }
    src.self = src

    const wrapper = shallow(
      <JsonObject
        src={src}
        theme='rjv-default'
        namespace={['root']}
        rjvId={rjvId}
        showComma
        isLast={false}
        jsvRoot
        collapsed={false}
        indentWidth={1}
        depth={1}
        type='object'
      />
    )
    const circularReferenceComponent = wrapper
      .find('span')
      .someWhere(node => node.text() === '[CIRCULAR REFERENCE]')
    expect(circularReferenceComponent).to.not.equal(undefined)
  })
})
