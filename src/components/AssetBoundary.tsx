import {Component,type ReactNode} from 'react';
import {Link} from 'react-router-dom';
/** A failed route chunk must leave navigation and static content usable. */
export class AssetBoundary extends Component<{children:ReactNode;fallback?:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return{failed:true}}
 render(){return this.state.failed?this.props.fallback??<main className="not-found" role="alert"><p>This page could not finish loading.</p><Link to="/">Return home</Link></main>:this.props.children}
}
