import { useState } from 'react';
import { Actions, LabFrame } from './ui';

export default function SchemaLab() {
  const [name, setName] = useState('add'),
    [args, setArgs] = useState('{"a": 3, "b": 5}'),
    [result, setResult] = useState('');
  function validate() {
    try {
      if (name !== 'add') throw new Error('Unknown tool');
      const parsed = JSON.parse(args);
      if (
        parsed === null ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed) ||
        Object.keys(parsed).length !== 2 ||
        !Number.isSafeInteger(parsed.a) ||
        !Number.isSafeInteger(parsed.b)
      )
        throw new Error('Expected exactly two safe integer fields: a and b');
      if (!Number.isSafeInteger(parsed.a + parsed.b))
        throw new Error('Result exceeds safe integer range');
      setResult(JSON.stringify({ sum: parsed.a + parsed.b }));
    } catch (error) {
      setResult('Rejected: ' + (error instanceof Error ? error.message : String(error)));
    }
  }
  return (
    <LabFrame
      id="schema"
      title="Tool boundary validator"
      label="Interactive lab with a synthetic fixture"
      intro="Registry contains one pure function: add(a: integer, b: integer). Change the tool name or arguments to see host validation."
    >
      <label className="block">
        Tool name
        <input
          className="field mt-1"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setResult('');
          }}
        />
      </label>
      <label className="block mt-3">
        Arguments JSON
        <textarea
          className="field mono mt-1"
          value={args}
          rows={3}
          onChange={(e) => {
            setArgs(e.target.value);
            setResult('');
          }}
        />
      </label>
      <Actions>
        <button className="button primary" onClick={validate}>
          Validate and execute
        </button>
      </Actions>
      <pre role="status" className="well lab-status mono whitespace-pre-wrap">
        {result || 'Waiting for proposal'}
      </pre>
    </LabFrame>
  );
}
