import { CheckCheckIcon, CheckIcon, Filter, SlidersHorizontal } from "lucide-react";
import Month from "./Month";
import { useState } from "react";
import { useEffect } from "react";
import {toast} from "react-toastify"
import axios from "axios"
import { useNavigate } from "react-router-dom";
function Monthly_Tracking(props){
  const {loan,id,refeshLoanDetails} = props;
  const [loading,setLoading] = useState(true);
  const navigate = useNavigate()
  const [filter,setFilter]=useState("all")
  console.log(id)
      const [InstallmentDetails,setInstallmentDetails]=useState([])
      const [updating,setUpdating] =useState(false);
      const getInstallments = async()=>{
          try{
            console.log("installments")
           const res = await axios.get(`https://loan-thandal-tracker-backend.onrender.com/loan/getinstallments/${loan._id}`,{withCredentials:true});
           console.log("after get details")
           const sortedInstallments = [...res.data.installments].sort(
                    (a, b) => new Date(a.dueDate) - new Date(b.dueDate)
            );
           setInstallmentDetails(sortedInstallments)
          }catch(err){
            if(err.response?.status==401){
             navigate("/login")       
            }
            console.log(err)
           toast.error("error in fetch loanDetails")
          }finally{
      setLoading(false);
    }
      }

    const handlemarkallpaid = async()=>{
      try{
        setUpdating(true);
        console.log("frontend")
        const res =await axios.put(`https://loan-thandal-tracker-backend.onrender.com/loan/mark-all-paid/${loan._id}`,
          {
            paidDate:new Date()
          },
          {
            withCredentials:true
          }
        )
        console.log(res);
        toast.success("All installments marked as paid!");
        await refeshLoanDetails();
      }catch(err){
        console.log(err);
        toast.error(err.response?.data?.message || "unable to update installments")
      }
      finally{
        setUpdating(false)
      }
    }

      // console.log(InstallmentDetails);
      useEffect(()=>{
        if(loan._id){
          getInstallments();
        }
      },[loan])
  console.log(InstallmentDetails)

   const filteredInstallments = InstallmentDetails.filter(item=>{
    if(filter=="paid"){
      return item.paid
    }
    if(filter=="unpaid"){
      return !item.paid;
    }
    return true;
   })

  if(loading){
        return(
        <div className="flex flex-col justify-center items-center h-screen gap-3">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-600">Loading Installments...</p>
        </div>
        )
    }
    return(
        <div className="mt-6 bg-white rounded-2xl shadow-lg p-5">
<div className="flex flex-col md:flex-row md:justify-between md:items-center mb-5 gap-3 md:gap-0">
  <div className="flex items-center justify-between gap-2 lg:gap-45">
  <h1 className="text-md font-bold whitespace-nowrap">
    Monthly Tracking
  </h1>
  {InstallmentDetails.some(item=>!item.paid) &&(
    <button onClick={handlemarkallpaid} disabled={updating} className="flex font-bold bg-blue-700 text-white text-xs sm:text-sm rounded-lg px-2 sm:px-3 py-2 items-center lg:px-4  lg:text-base transition hover:bg-blue-800 cursor-pointer disabled:opacity-50"><CheckCheckIcon className="mr-1"/>{updating?"Updating":"Mark All as Paid"}</button>)}
  </div>
  <select
    className="border whitespace-nowrap border-gray-300 bg-white rounded-xl text-center w-full md:w-auto py-1 lg:py-2 "
    value={filter}
    onChange={(e)=>setFilter(e.target.value)}
  >
    <option value="all">All Installments</option>
    <option value="paid">Paid</option>
    <option value="unpaid">Pending</option>
  </select>
  </div>
        {
          filteredInstallments.map((item)=>(
            <Month key={item._id} ln={item} refeshLoanDetails={refeshLoanDetails} />
          ))
        }

        
        </div>
    )
}
export default Monthly_Tracking;