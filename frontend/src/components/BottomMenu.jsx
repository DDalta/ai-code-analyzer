import React from 'react'

function BottomMenu() {
  return (
    <div className="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-black border-2">
        <div className="flex justify-around items-center">
            <button className="bg-red-500 border-2">+</button>
            <button className="bg-red-500 border-2">-</button>
        </div>
    </div>
  )
}

export default BottomMenu