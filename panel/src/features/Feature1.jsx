import { useEffect } from "react";
import { useSelector,useDispatch } from "react-redux";
import { fetchContent } from "./feature1Api";

const  Feature1 = () => {
    const dispatch = useDispatch()
  
    useEffect(() => {
      dispatch(fetchContent())
    }, [dispatch])
  
    const contents = useSelector((state) => state.content.contents)
    const isLoading = useSelector((state) => state.content.isLoading)
    const error = useSelector((state) => state.content.error)
  
    if (isLoading) {
      return 'loading...'
    }
  
    if (error) {
      return error
    }
  
    return (
      <div className='grid gap-4 grid-cols-2  md:grid-cols-4 lg:grid-cols-8  p-4'>
        {contents.map((content) => (
          <div key={content.id}>
            <h3>{content.name}</h3>
            <h3>{content.username}</h3>
          </div>
        ))}
      </div>
    )
  }
  
  export default Feature1;