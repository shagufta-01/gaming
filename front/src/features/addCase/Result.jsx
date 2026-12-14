import React, { useEffect } from 'react';
import Swal from 'sweetalert2';
import axios from 'axios';
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from 'react-redux';
import { fetchTxnSabPaisa } from './addCaseApi'



const Result = (props) => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const location = useLocation();
    const resutfromResponse = localStorage.getItem('playerDetails')
    // console.log("Payment Gateway Response ::", resutfromResponse);

    const decodedValue = queryStringToJSON(resutfromResponse)
    function queryStringToJSON(qs) {
        qs = qs || location.search.slice(1);

        var pairs = qs.split('&');
        var result = {};
        pairs.forEach(function (p) {
            var pair = p.split('=');
            var key = pair[0];
            var value = decodeURIComponent(pair[1] || '');

            if (result[key]) {
                if (Object.prototype.toString.call(result[key]) === '[object Array]') {
                    result[key].push(value);
                } else {
                    result[key] = [result[key], value];
                }
            } else {
                result[key] = value;
            }
        });

        return JSON.parse(JSON.stringify(result));
    };

    const pairs = resutfromResponse.split("&")

    const keyValuePairs = pairs.map((pair, index) => {
        const [key, value] = pair.split("=")
        const decodedValue = decodeURIComponent(value)
        return { id: index + 1, key, value: decodedValue }
    })


    useEffect(() => {
        if (decodedValue.status == "SUCCESS" || decodedValue.status == "FAILED") {
            dispatch(fetchTxnSabPaisa(decodedValue)).then(res => {
                if (res?.payload?.data?.msg == 'pending') {
                    localStorage.removeItem('playerDetails')
                    navigate('/home')
                    setTimeout(() => {
                        Swal.fire({
                            title: 'Deposit is pending. will update after some time',
                            icon: 'success',
                            confirmButtonText: 'OK'
                        })
                    }, 1000)
                } else {
                    localStorage.removeItem('playerDetails')
                    const icon = res?.payload?.data?.msg == 'success' ? 'success' : 'danger'
                    const title =
                        res?.payload?.data?.msg == 'success'
                            ? 'Deposit submited successfully'
                            : 'Transaction Failed'
                            setTimeout(() => {
                                Swal.fire({
                                    title: title,
                                    icon: icon,
                                    confirmButtonText: 'OK'
                                })
                            }, 1000)
                    navigate('/home')
                }

            })
                .catch(e => {
                    console.log(e, 'e.e.e.')
                    if (e.response.status == 400) {
                        localStorage.removeItem('playerDetails')
                        Swal.fire({
                            title: "Not a valid transaction",
                            icon: 'danger',
                            confirmButtonText: 'OK'
                        })
                        navigate('/home')
                        //   localStorage.removeItem('access_token')
                        //   window.location.reload()

                    }
                })
        }
    }, [])
    return (
        <>
            Redirecting please wait....
        </>

    )
}
export default Result;