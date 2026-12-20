import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { dracula } from 'react-syntax-highlighter/dist/esm/styles/prism';

export default function AnalysisViewer({content, status}) {
  if (!content && status === "idle") return null;
  
  const analysisComponents = {
    code: ({className, children, ...props}) => {
      const match = /language-(\w+)/.exec(className || ""); // use regular expressions to find the language in className
      if (!match) {
        return <code className={className} {...props}>
          {children}
        </code>
      }
      console.log(match);
      return (
        <SyntaxHighlighter
          style={dracula}
          language={match[1]}
          showInlineLineNumbers
          wrapLongLines
      
          {...props}
        >
          {/* remove trailing \n at the end of code blocks */}
          {String(children).replace(/\n$/, '')}
        </SyntaxHighlighter>
      )
    },
    li : ({className, children, ...props}) => {
      return (
        <li className={`${className} analysis-li`} {...props}>
          {children}
        </li>
      )
    },
  }


  //dark:bg-gray-900 dark:border-gray-900
  return (
    <>
      <h2>Analysis Report</h2>
      <div className="flex-1 bg-code-bg border-code-bg border rounded-xl px-5 pb-32 pt-4 shadow-xl">
        {/* https://strapi.io/blog/react-markdown-complete-guide-security-styling#adding-syntax-highlighting-to-code-blocks */}
        <ReactMarkdown 
          remarkPlugins={[remarkGfm]}
          components={analysisComponents}
        >
          {content || "Waiting for analysis report..."} 
        </ReactMarkdown>
        {status === 'streaming' && (
          <p>Generating analysis...</p>
        )}
      </div>
    </>
  )
}
