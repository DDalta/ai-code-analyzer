import React from 'react'

function Button({ children, disabled=false, ...props }) {
  return (
    <button 
      className="mx-2 border-none rounded-(--button-radius) bg-(--button-outline-color)"
      disabled={disabled}
      {...props}
    >
      {
        disabled ? 
        (
          // figure out svg fill color
          <span className="block box-border p-1 aspect-square border-2 rounded-(--button-radius) bg-(--button-disabled-color) border-(--button-disabled-color) text-(--icon-disabled-color)">
            {children}
          </span>
        ) 
        : 
        (
          <span className="block box-border p-1 aspect-square border-2 rounded-(--button-radius) bg-(--button-color) border-(--button-outline-color) text-(--icon-color) translate-y-[-0.2em] hover:translate-y-[-0.33em] active:translate-y-0 transition-transform duration-100 ease-in-out cursor-pointer">
            {children}
          </span>
        )
      }
    </button>
  )
}

export default Button;