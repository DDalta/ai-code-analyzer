import React from 'react'

function Button({ children, ...props }) {
  return (
    <button className="mx-2 border-none cursor-pointer rounded-(--button_radius) bg-(--button_outline_color)"
      {...props}
    >
      <span className="block box-border p-1 aspect-square border-2 rounded-(--button_radius) bg-(--button_color) text-(--button_outline_color) -translate-y-[0.2em] hover:-translate-y-[0.33em] active:translate-y-0 transition-transform duration-100 ease-in-out">
        {children}
      </span>
    </button>
  )
}

export default Button;