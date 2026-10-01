"use client";
import { createElement } from 'react'

export default function Form() {
    return createElement(
        'form',
        { className: 'w-[500px] mx-auto pt-20 flex flex-col gap-2' },
        createElement('select', {
            placeholder: 'Select a category',
            className: 'w-full border p-2 rounded-md',
        }, [
            createElement('option', { value: '' }, 'Select a category'),
            createElement('option', { value: 'electronics' }, 'Electronics'),
            createElement('option', { value: 'clothing' }, 'Clothing'),
            createElement('option', { value: 'books' }, 'Books')
        ]),
        createElement('input', {
            type: 'text',
            placeholder: 'Input your title',
            className: 'w-full border p-2 rounded-md',
        }),
        createElement('textarea', {
            rows: 10,
            placeholder: 'Input your content',
            className: 'w-full border p-2 rounded-md',
        }),
        createElement('button', { onClick: () => alert("Form submitted!") }, 'Submit'),

        
    )
    
}   