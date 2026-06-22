
import React, { useState, useEffect } from 'react';
import api, { getShopUrl } from '../lib/api';
import { Link, useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';

const ShopCard = ({ shop }) => {
  const handleCopyLink = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const link = getShopUrl(shop.shopName);
    try {
      await navigator.clipboard.writeText(link);
      toast.info('Link copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy:', err);
      toast.info('Failed to copy link.');
    }
  };

  return (
    <>
    <Link to={`/shop/${shop.shopName}`} className="flex flex-1 justify-center  gap-4 w-full rounded-xl border bg-gray-200 p-4 items-center shop-card transition-all duration-200 ease-in-out border-gray-200 hover:shadow-lg hover:border-blue-500 hover:bg-slate-200 ">
      <div
        className="bg-center bg-no-repeat aspect-square bg-cover rounded-lg w-12 h-12 shrink-0"
        style={{
          backgroundImage: `url(${shop.image || 'https://placehold.co/400x400'})`
        }}

      ></div>
      <div className="flex flex-col justify-center flex-grow">
        <h3>{shop.shopName}</h3>
        <div className="flex items-center mt-1">
          <Link
            to={`/shop/${shop.shopName}`}
            className="text-blue-600 text-xs break-all mr-2 hover:underline"
          >
            {getShopUrl(shop.shopName)}
          </Link>
          <button
            onClick={handleCopyLink}
            className="bg-blue-500 text-white py-0.5 px-2 rounded text-xs hover:bg-blue-600 transition-colors duration-200"
          >
            Copy
          </button>
        </div>
      </div>
    </Link>
    <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
    </>
  );
};

const ShopSearchPage = () => {
  const [query, setQuery] = useState('');
  const [shops, setShops] = useState([]);
  const [userInitial, setUserInitial] = useState('');
  const [fullName, setFullName] = useState('');  
  const [userarea, setuserarea] = useState('');
  const navigate = useNavigate();
  // const [searching, setSearching] = useState(false);
  // const [queries, setQueries] = useState([]);

  const fetchShops = async () => {
    const token = localStorage.getItem('token');
    // setSearching(false);
    localStorage.setItem('searchQuery', query);
    try {
      const response = await api.get(
        `/shoplinks${query ? `?query=${encodeURIComponent(query)}` : ''}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setShops(response.data);
    } catch (err) {
      console.error('Failed to load shops:', err);
    }
  };

  useEffect(() => {
  
    const storedName = localStorage.getItem('fullName');
    
    const userrole=localStorage.getItem('role'); 

    if (storedName) {
      setFullName(storedName);
      setUserInitial(storedName.charAt(0).toUpperCase());
    }
    if (userrole === 'customer') {
      const storedarea = localStorage.getItem('userarea');
      if (storedarea) {
        setuserarea(storedarea); 
      }
    }
   

    fetchShops();
  }, [query]);

  const handleLogout = () => {
    localStorage.clear();
    setUserInitial('');
    setFullName('');
    setuserarea('');
    navigate('/');
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-white md:pl-40">
      {/* Navbar */}
      <nav className="px-4 py-3 flex items-center bg-white text-gray-800 shadow-md fixed top-0 left-0 right-0 z-50">
        <div className="flex-none">
          <Link to="/" className="text-xl font-bold">
            ShopSphere
          </Link>
        </div>

        <div className="flex-1 flex justify-center mx-4">
          <label className="h-10 max-w-xl w-full">
            <div className="flex w-full items-stretch h-full bg-white rounded-full border border-gray-300">
              <div className="text-gray-500 flex items-center justify-center pl-3 rounded-l-full">
                <svg fill="currentColor" height="20px" width="20px" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
                  <path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search for products"
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-full text-gray-800 focus:outline-none focus:ring-0 border-none h-full px-4 pl-2 text-sm font-medium leading-normal"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onclick={() => {}}  
              />
            </div>
          </label>
          {/* {searching && 
          
          queries.length > 0 (
            <div className="absolute top-12 left-0 w-full max-w-xl bg-white border border-gray-300 rounded-lg shadow-lg z-50">
              <ul className="max-h-60 overflow-y-auto">
                {queries.map((q, index) => (
                  <li key={index} className="px-4 py-2 hover:bg-gray-100 cursor-pointer" onClick={() => {setQuery(q); setSearching(false);}}>
                    {q}
                  </li>
                ))}
              </ul>
            </div>
          )} */}
          
      

        {/* <div className="flex-none">
          <Link to="/cart" className="text-gray-800 hover:text-gray-600">
            <svg fill="currentColor" height="24px" width="24px" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            
              <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm0 2c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm10-2c-1.1 0-1.99.9-1.99 2S15.9 22 17 22s2-.9 2-2-.9-2-2-2zm0 2c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zM7.16 14l.84-2h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49a.996.996 0 0 0-.86-1.48H5.21l-..94-2H1v2h2l3.6 7.59-1.35 2.44C4.52 14.37 5.48 16 7 16h12v-2H7.42c-.13 0-.25-.08-.31-.19L7.16 14z" />
              </svg>
              </Link>
              </div> */}
          
        </div>

        <div className="flex-none flex items-center gap-4">
          <button
            onClick={handleLogout}
            className="text-orange-500 bg-white px-4 py-2 rounded-full font-semibold hover:bg-orange-100"
          >
            Logout
          </button>

          <div className="flex items-center gap-2 px-2 py-1 bg-white rounded-full shadow">
            <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center text-white font-bold">
              {userInitial}
            </div>
            <span className="text-sm font-semibold text-orange-600">
              {fullName}
            </span>
          </div>
        </div>
      </nav>

      {/* Main Section */}
      <div className="px-4 py-2 pt-20 flex-1 overflow-y-auto  h-full md:w-3/4">
        {query.trim() ? (
          <>
            <h2 className="text-gray-800 text-lg font-semibold mb-3">
              Search Results for "{query}"
            </h2>
            {shops.length > 0 ? (
              <div className="flex flex-col w-full gap-4 justify-center items-center">
                {shops.map((shop, index) => (
                  <ShopCard shop={shop} key={index} />
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-10">
                "{query}" is not available in any shops.
              </div>
            )}
          </>
        ) : (
          <>
          
              <h2 className="text-gray-800 text-lg font-semibold pb-3 pt-2 ">
  {userarea ? `Nearby Shops Shown (${userarea})` : 'All Shops'}
</h2>

            
            <div className="flex flex-col w-full gap-4 justify-center items-center ">
              {shops.map((shop, index) => (
                <ShopCard shop={shop} key={index} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ShopSearchPage;
