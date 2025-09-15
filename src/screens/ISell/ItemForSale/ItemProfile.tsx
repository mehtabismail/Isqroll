import i18next from 'i18next';
import moment from 'moment';
import React, {useEffect, useRef, useState} from 'react';
import {
  Alert,
  FlatList,
  Keyboard,
  Linking,
  Platform,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

import Modal from 'react-native-modal';
import {useDispatch, useSelector} from 'react-redux';
import {TakePictures} from '.';
import {
  CustomBottomSheet,
  CustomButton,
  CustomCheckBox,
  CustomDatePicker,
  CustomDropDown,
  CustomGooglePlaces,
  CustomInput,
  CustomLoading,
  CustomSwitch,
  TextBold,
  TextMedium,
  TextRegular,
  TextSemiBold,
} from '../../../components';
import {useTheme} from '../../../hooks';
import {useLazyGetCatagoriesQuery} from '../../../services/catagories/catagory';
import {
  useDeleteItemForSaleMutation,
  useItemForSaleMutation,
} from '../../../services/submitForms/forms';
import {setSubCatagory} from '../../../store/catagories/Catagories';
import {RootState} from '../../../store/store';
import {sHight, sWidth} from '../../../utils/ScreenDimentions';
import {
  setDeleteItemForSale,
  setShippingMethods,
  setUpdateItemForSale,
  setWithDrawItemForSale,
} from '../../../store/Forms/ItemForSale';
import {
  imageUploading,
  storeUserCheckPermissons,
} from '../../../store/auth/AuthSlice';
import {toastDangerMessage} from '../../../utils/helpers';
import {currentStack} from '../../../store/stack/StackSlice';
import {
  useSingleListingQuery,
  useUpdateListingMutation,
} from '../../../services/modules/Listings/getSingleListing';
import {StackActions, useIsFocused} from '@react-navigation/native';
import {useUploadImagesMutation} from '../../../services/submitForms/imageUploadForm';
import {
  dropdownCondition,
  dropdownPaymentOption,
  shipping_methods,
} from '../../../utils/dummyData';
import {axiosUploadImagesMutation} from '../../../services/submitForms/imageUploadFormAxios';
import {useLazyGetUserCheckPermissionsQuery} from '../../../services/accountSettings/userProfileService';
import {FE_URL} from '../../../config';

type Props = {
  selected: number;
  navigation: any;
  isEdit?: boolean;
  setSelected: CallableFunction;
  id?: string;
  scrollEnabled?: boolean;
  setScrollEnabled?: CallableFunction;
  setScrollEnabledDate?: CallableFunction;
};

const ItemProfile = ({
  selected,
  setSelected,
  id,
  isEdit,
  edit_single_listing_data,
  withdrawn,
  navigation,
  scrollEnabled,
  setScrollEnabled,
  setScrollEnabledDate,
}: any) => {
  const {Colors, Images, Fonts, Gutters, Layout} = useTheme();
  const categories = useSelector(
    (state): RootState => state.catagories?.categories,
  );
  const subCategories = useSelector(
    (state): RootState => state.catagories?.subCategories,
  );

  const user_permissions = useSelector(
    (state): RootState => state.auth?.user_permissions,
  );

  const dispatch = useDispatch();

  const [pickupAvailable, setPickupAvailable] = useState<boolean>(false);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [showBottomSheetText, setShowBottomSheetText] = useState('');
  const [loading, setLoading] = useState(false);
  const isUploading = useRef(false);
  const [reLaod, setReload] = useState(0);
  const [location, setLocation] = useState<any>(null);
  const [selectedShippingDetail, setSelectedShippingDetail] = useState([]);
  const [allShippingDetail, setAllSelectedShippingDetail] =
    useState(shipping_methods);
  // console.log('>>>>selectedShippingDetail 44 ', selectedShippingDetail);
  // console.log('>>>user_permissions ', user_permissions);

  const isValidTimeFormat = time => {
    // Regular expression for HH:mm format (24-hour clock)
    const timeRegex = /^[0-2][0-9]:[0-5][0-9]$/;

    // Check if the time string matches the regex
    return typeof time === 'string' && timeRegex.test(time);
  };
  const findFlagById = (array, value) => {
    return array.find(item => item.value === value);
  };
  const findIndexByValue = (array, value) => {
    return array.findIndex(item => item.value === value);
  };
  const addItem = (array, newItem) => {
    return [...array, newItem];
  };
  const filterItemByValue = (array, value) => {
    return array.filter(item => item.value !== value);
  };
  function getNameById(id: string) {
    const item = categories.find((element: any) => element._id === id);
    return item ? item.name : null;
  }

  function getSubCategoryName(categoryId: string, subCategoryId: string) {
    const category = categories.find(cat => cat._id === categoryId);
    if (!category) {
      return null;
    }

    const subCategory = category.sub_categories.find(
      sub => sub._id === subCategoryId,
    );
    return subCategory ? subCategory.name : null;
  }

  const concatenateDateTime = (date, time) => {
    let r = null;
    console.log('>>>date 99 ', date);
    console.log('>>>time 99 ', time);

    if (date && date !== 'Invalid date') {
      let dateOnly = null;
      if (typeof date === 'string') {
        dateOnly = date?.includes('T')
          ? moment(date).format('YYYY-MM-DD')
          : date;
      } else {
        dateOnly = moment(date).format('YYYY-MM-DD');
      }
      if (time && time !== 'Invalid date') {
        r = new Date(dateOnly + ' ' + time);
      } else {
        r = new Date(dateOnly);
      }

      console.log('>>>dateOnly 99 ', dateOnly);
    }

    console.log('>>>r 99 ', r);
    return r;
  };
  const concatenateDateTimeNew = (date, time) => {
    let result = null;
    console.log('>>>date 99 ', date);
    console.log('>>>time 99 ', time);

    if (date && date !== 'Invalid date') {
      let dateOnly = null;
      if (typeof date === 'string') {
        dateOnly = date.includes('T') ? date.split('T')[0] : date;
      } else {
        dateOnly = moment(date).format('YYYY-MM-DD');
      }

      if (time && time !== 'Invalid date') {
        // Combine date and time, and treat as UTC
        result = moment
          .utc(`${dateOnly} ${time}`, 'YYYY-MM-DD HH:mm')
          .toISOString();
      } else {
        // Use just the date, treat as UTC
        result = moment
          .utc(`${dateOnly} 00:00`, 'YYYY-MM-DD HH:mm')
          .toISOString();
      }

      console.log('>>>dateOnly 99 ', dateOnly);
    }
    console.log('>>>result 99 ', result);
    return result;
  };
  const handleEndTime = end_time => {
    if (end_time) {
      if (!end_time || end_time === 'Invalid date') {
        return null;
      }
      if (isValidTimeFormat(end_time)) {
        return end_time; // Return the time as is if it's valid
      } else {
        return null; // Return null if it's not valid
      }
    }
    return null;
  };

  const [data, setData] = useState({
    title: isEdit ? edit_single_listing_data?.title : null,
    user: isEdit ? edit_single_listing_data?.user : null,
    category: isEdit ? edit_single_listing_data?.category : null,
    sub_category: isEdit ? edit_single_listing_data?.sub_category : null,
    make: isEdit ? edit_single_listing_data?.make : null,
    model: isEdit ? edit_single_listing_data?.model : null,
    type: selected == 0 ? 'auction' : 'fixed_price',
    images: isEdit ? edit_single_listing_data?.images : null,
    condition: isEdit ? edit_single_listing_data?.condition : null,
    fixed_price_offer: isEdit
      ? Number(edit_single_listing_data?.fixed_price_offer)
      : null,
    start_price: isEdit ? edit_single_listing_data?.start_price : null,
    reserve_price: isEdit ? edit_single_listing_data?.reserve_price : null,
    buy_now_price: isEdit ? edit_single_listing_data?.buy_now_price : null,
    description: isEdit ? edit_single_listing_data?.description : null,
    pickup_available: isEdit
      ? edit_single_listing_data?.pickup_available
      : false,
    pickup_location: isEdit ? edit_single_listing_data?.pickup_location : null,
    pickup_location_coordinates: isEdit
      ? edit_single_listing_data?.pickup_location_coordinates
      : {
          lat: null,
          lng: null,
        },
    payment_option: isEdit ? edit_single_listing_data?.payment_option : 'other',
    start_date: isEdit ? edit_single_listing_data?.start_date : null,
    end_date: isEdit ? edit_single_listing_data?.end_date : null,
    end_time: isEdit ? handleEndTime(edit_single_listing_data?.end_time) : null, //Invalid date
    shipping: null,
    show_phone: isEdit ? edit_single_listing_data?.show_phone : false,
    make_an_offer: isEdit ? edit_single_listing_data?.make_an_offer : false,
    listing_type: 'general',
  });
  const [addressMatch, setAddressMatch] = useState(
    isEdit ? edit_single_listing_data?.pickup_location : null,
  );

  // console.log('>>> date >>>>> 44 ', data?.end_date);
  // console.log('>>>>edit_single_listing_data 33 ', edit_single_listing_data);

  const [selectedStartDate, setSelectedStartDate] = useState(
    isEdit ? edit_single_listing_data?.start_date : '',
  );
  const [selectedEndDate, setSelectedEndDate] = useState(
    isEdit ? edit_single_listing_data?.end_date : '',
  );
  const [isShowUserPermissionDialog, setIsShowUserPermissionDialog] = useState(
    user_permissions?.is_allowed == false ? true : false,
  );

  const [timeFormate, setTimeFormate] = useState('');

  const [error, setError] = useState({
    field: '',
    message: '',
  });

  // console.log('>>>data 777 ', JSON.stringify(data));

  const [getCatagories] = useLazyGetCatagoriesQuery();
  const [getUserPermissions] = useLazyGetUserCheckPermissionsQuery();

  const [uploadImg, {isLoading: uploadImageLoading}] =
    useUploadImagesMutation();

  const [ItemForSaleApi, {isLoading}] = useItemForSaleMutation();
  const [deleteProduct, {isLoading: deleteLoading}] =
    useDeleteItemForSaleMutation();
  const getSingleListing = useSingleListingQuery(id, {skip: !isEdit});
  const [updateProduct] = useUpdateListingMutation();
  const updateItemForSale: any = useSelector(
    (state: RootState) => state.itemForSaleProduct?.updateItemForSale,
  );
  const deleteItemForSale: any = useSelector(
    (state: RootState) => state.itemForSaleProduct?.deleteItemForSale,
  );
  const withDrawItemForSale: any = useSelector(
    (state: RootState) => state.itemForSaleProduct?.withDrawItemForSale,
  );

  const isFocused = useIsFocused();
  useEffect(() => {
    if (isFocused) {
      getUserPermissions('?feature=isell&key=other');
    }
  }, [isFocused]);

  useEffect(() => {
    setIsShowUserPermissionDialog(
      user_permissions?.is_allowed == false ? true : false,
    );
  }, [user_permissions]);
  useEffect(() => {
    // if (user_data?.shipping_methods.length > 0) {
    getCatagories('&type=general').then((res: any) => {
      if (res?.data?.categories) {
        res?.data?.categories?.map(item => {
          if (data?.category) {
            if (item._id === data?.category) {
              dispatch(setSubCatagory(item.sub_categories));
            }
          }
        });
      }
    });
    // } else {
    //   Alert.alert(
    //     'Shipping Details',
    //     'Please enter shipping details in account settings',
    //     [
    //       {
    //         text: 'Cancel',
    //         onPress: () => navigation?.goBack(),
    //       },
    //       {
    //         text: 'OK',
    //         onPress: () => navigation?.navigate('AccountSetting'),
    //       },
    //     ],
    //   );
    // }

    return () => {};
  }, [data?.category]);

  useEffect(() => {
    if (edit_single_listing_data) {
      setData({
        title: isEdit ? edit_single_listing_data?.title : null,
        user: isEdit ? edit_single_listing_data?.user : null,
        category: isEdit ? edit_single_listing_data?.category : null,
        sub_category: isEdit ? edit_single_listing_data?.sub_category : null,
        make: isEdit ? edit_single_listing_data?.make : null,
        model: isEdit ? edit_single_listing_data?.model : null,
        type: selected == 0 ? 'auction' : 'fixed_price',
        images: isEdit ? edit_single_listing_data?.images : null,
        condition: isEdit ? edit_single_listing_data?.condition : null,
        fixed_price_offer: isEdit
          ? edit_single_listing_data?.fixed_price_offer
          : null,
        start_price: isEdit ? edit_single_listing_data?.start_price : null,
        reserve_price: isEdit ? edit_single_listing_data?.reserve_price : null,
        buy_now_price: isEdit ? edit_single_listing_data?.buy_now_price : null,
        description: isEdit ? edit_single_listing_data?.description : null,
        pickup_available: isEdit
          ? edit_single_listing_data?.pickup_available
          : false,
        pickup_location: isEdit
          ? edit_single_listing_data?.pickup_location
          : null,
        pickup_location_coordinates: isEdit
          ? edit_single_listing_data?.pickup_location_coordinates
          : {
              lat: null,
              lng: null,
            },
        payment_option: isEdit
          ? edit_single_listing_data?.payment_option
          : null,
        start_date: isEdit ? edit_single_listing_data?.start_date : null,
        end_date: isEdit ? edit_single_listing_data?.end_date : null,
        end_time: isEdit
          ? handleEndTime(edit_single_listing_data?.end_time)
          : null,
        shipping: null,
        show_phone: isEdit ? edit_single_listing_data?.show_phone : false,
        make_an_offer: isEdit ? edit_single_listing_data?.make_an_offer : false,
        listing_type: 'general',
      });
      setSelectedShippingDetail(
        isEdit ? edit_single_listing_data?.shipping_methods : [],
      );
      setAllSelectedShippingDetail(shipping_methods);
      setSelectedStartDate(isEdit ? edit_single_listing_data?.start_date : '');
      setSelectedEndDate(isEdit ? edit_single_listing_data?.end_date : '');
      setTimeFormate(
        isEdit ? handleEndTime(edit_single_listing_data?.end_time) : '',
      );
    }
    return () => {};
  }, [edit_single_listing_data, selected]);

  useEffect(() => {
    console.log('error is here  ', error?.message);
    if (error?.message) {
      toastDangerMessage(error?.message);
      setLoading(false);
      isUploading.current = false;

      setReload(reLaod + 1);
    }
    return () => {};
  }, [error]);

  const validationsMesssages = () => {
    let error = {field: '', message: ''};
    if (data?.images?.length == 0 || data?.images == null) {
      error.field = 'itemForSaleProduct.images';
      error.message = 'Select up to 20 photos.';
      return setError(error);
    } else if (!data?.title) {
      error.field = 'itemForSaleProduct.title';
      error.message = 'Please provide title';
      return setError(error);
    } else if (!data?.category) {
      error.field = 'itemForSaleProduct.catagory';
      error.message = 'Please select category';
      return setError(error);
    } else if (!data?.sub_category) {
      error.field = 'itemForSaleProduct.subCatagory';
      error.message = 'Please select subcategory';
      return setError(error);
    } else if (!data?.condition) {
      error.field = 'itemForSaleProduct.condition';
      error.message = 'Please select condition';
      return setError(error);
    } else if (selected === 1 && data?.fixed_price_offer == null) {
      error.field = 'itemForSaleProduct.fixed_price_offer';
      error.message = 'Price is required';
      return setError(error);
    } else if (data?.description == null) {
      error.field = 'itemForSaleProduct.description';
      error.message = 'Description is required';
      return setError(error);
    } else if (
      (data?.pickup_available ||
        selectedShippingDetail?.some(option => option.value === 'pickup')) &&
      !data?.pickup_location
    ) {
      error.field = 'itemForSaleProduct.pickup_location';
      error.message = 'Pickup location is required';
      return setError(error);
    } else if (
      (data?.pickup_available ||
        selectedShippingDetail?.some(option => option.value === 'pickup')) &&
      data?.pickup_location &&
      data?.pickup_location !== addressMatch
    ) {
      error.field = 'itemForSaleProduct.pickup_location';
      error.message = 'Please select address from dropdown';
      return setError(error);
    } else if (data?.payment_option == null) {
      error.field = 'itemForSaleProduct.payment_option';
      error.message = 'Payment option is required';
      return setError(error);
    } else if (selected === 0 && data?.start_price == null) {
      error.field = 'itemForSaleProduct.start_price';
      error.message = 'Start price is required';
      return setError(error);
    } else if (data?.start_date == null && selected === 0) {
      error.field = 'itemForSaleProduct.startDate';
      error.message = 'Start Date is required';
      return setError(error);
    } else if (data?.end_date == null && selected === 0) {
      error.field = 'itemForSaleProduct.endDate';
      error.message = 'End Date is required';
      return setError(error);
    } else if (data?.end_time == null && selected === 0) {
      error.field = 'itemForSaleProduct.endTime';
      error.message = 'Closing time is required';
      return setError(error);
    } else if (selectedShippingDetail.length < 1) {
      error.field = 'itemForSaleProduct.shipping';
      error.message = 'Please select a shipping method';
      return setError(error);
    } else if (
      selectedShippingDetail.length > 0 &&
      selectedShippingDetail?.some(
        option =>
          option.value === 'specify_costs' &&
          (option.amount === null || option.amount == ''),
      )
    ) {
      error.field = 'itemForSaleProduct.shippingCost';
      error.message = 'Please specify shipping cost';
      setError(error);
      console.log('comees here 11 ');

      return setError(error);
    } else {
      return true;
    }
  };
  const submitItemForSaleProduct = async () => {
    isUploading.current = true;
    setLoading(true);

    const formdata = new FormData();
    if (validationsMesssages() !== true) {
      setLoading(false);
      isUploading.current = false;
      setReload(reLaod + 1);
    } else {
      setError({
        field: '',
        message: '',
      });
      if (!!isEdit) {
        const filteredArrtoUpload = data?.images?.filter(item =>
          item.hasOwnProperty('uri'),
        );
        if (filteredArrtoUpload?.length > 0) {
          const filteredArrtoUploadAlreadID = data?.images?.filter(
            item => !item.hasOwnProperty('uri'),
          );
          filteredArrtoUpload?.forEach(item => formdata.append('files', item));
          // return console.log('started image upload in updating');
          // dispatch(imageUploading(true));
          axiosUploadImagesMutation(formdata)
            .then((res: any) => {
              console.log('image is uploading 66 ', res);

              if (res?.data?.document) {
                console.log('images uploaded successfully', res?.data);
                let time24Hour = timeFormate
                  ? moment(timeFormate).format('HH:mm')
                  : '';
                time24Hour = isValidTimeFormat(time24Hour)
                  ? time24Hour
                  : data?.end_time;
                let body = {
                  ...data,
                  type: selected == 0 ? 'auction' : 'fixed_price',
                  images: [
                    ...filteredArrtoUploadAlreadID,
                    ...res?.data?.document,
                  ],
                  pickup_location_coordinates: !data?.pickup_available
                    ? data?.pickup_location_coordinates
                    : location
                    ? location
                    : data?.pickup_location_coordinates,
                  end_time: time24Hour,
                  end_date: concatenateDateTime(selectedEndDate, time24Hour),
                  // status: 'active',
                  status: edit_single_listing_data?.status,
                  shipping_methods: selectedShippingDetail,
                };

                console.log('test alpha 44 body ', body);
                updateProduct({id: id, body: body})
                  .then((res: any) => {
                    console.log('res updateProduct 66 ', res);
                    setLoading(false);
                    // if (res?.data?.message == 'Item updated successfully') {
                    if (res?.data?.message) {
                      setLoading(false);
                      setShowBottomSheetText(res?.data?.message);
                      if (Platform.OS == 'ios') {
                        setTimeout(() => {
                          setShowBottomSheet(true);
                        }, 700);
                      } else {
                        console.log('>>> test 11 ');

                        setShowBottomSheet(true);
                      }
                      // setTimeout(() => {
                      //   setShowBottomSheet(false);
                      //   dispatch(currentStack(null));
                      //   navigation.reset({
                      //     index: 0,
                      //     routes: [{name: 'HomeContainer'}],
                      //   });
                      // }, 5000);
                    } else {
                      console.log('something went wrong');

                      isUploading.current = false;
                      setLoading(false);
                      setReload(reLaod + 1);
                    }
                  })
                  .catch(() => {
                    setLoading(false);
                    isUploading.current = false;
                    setReload(reLaod + 1);
                  });
              } else {
                setLoading(false);
                isUploading.current = false;
                setReload(reLaod + 1);
              }
            })
            .catch(() => {
              setLoading(false);
              isUploading.current = false;
              setReload(reLaod + 1);
            });
        } else {
          let time24Hour = timeFormate
            ? moment(timeFormate).format('HH:mm')
            : '';

          time24Hour = isValidTimeFormat(time24Hour)
            ? time24Hour
            : data?.end_time;
          let body = {
            ...data,
            type: selected == 0 ? 'auction' : 'fixed_price',
            pickup_location_coordinates: !data?.pickup_available
              ? data?.pickup_location_coordinates
              : location
              ? location
              : data?.pickup_location_coordinates,

            end_time: time24Hour,
            end_date: concatenateDateTime(selectedEndDate, time24Hour),
            // status: 'active',
            status: edit_single_listing_data?.status,

            shipping_methods: selectedShippingDetail,
          };

          console.log('test alpha 55 body ', body);
          updateProduct({id: id, body: body})
            .then((res: any) => {
              console.log('test alpha 55   11 ');
              console.log(res);
              setLoading(false);
              // if (res?.data?.message == 'Item updated successfully') {
              if (res?.data?.message) {
                console.log('>>> test 22 a ');

                console.log('test alpha 55   33 ');
                setLoading(false);
                setShowBottomSheetText(res?.data?.message);
                if (Platform.OS == 'ios') {
                  setTimeout(() => {
                    setShowBottomSheet(true);
                  }, 700);
                } else {
                  console.log('>>> test 22 ');
                  setShowBottomSheet(true);
                }
                // setTimeout(() => {
                //   setShowBottomSheet(false);
                //   dispatch(currentStack(null));
                //   navigation.reset({
                //     index: 0,
                //     routes: [{name: 'HomeContainer'}],
                //   });
                // }, 5000);
              } else {
                console.log('test alpha 55   22 ');
                console.log('something went wrong 234 ');
                isUploading.current = false;
                setLoading(false);
                setReload(reLaod + 1);
              }
            })
            .catch(() => {
              console.log('test alpha 55   55 ');
              console.log('something went wrong 235 ');
              isUploading.current = false;
              setLoading(false);
              setReload(reLaod + 1);
            });
        }
      } else {
        // return console.log('second side');
        setLoading(true);
        data?.images?.forEach(item => formdata.append('files', item));
        console.log('started image upload');
        // dispatch(imageUploading(true));
        axiosUploadImagesMutation(formdata)
          .then((res: any) => {
            console.log('image is uploading 88 ', res);
            // setTimeout(() => {
            //   setLoading(false);
            //   isUploading.current = false;
            //   setReload(reLaod + 1);
            // }, 2000);
            if (res?.data?.document) {
              console.log('images uploaded successfully', res?.data?.document);
              let time24Hour = timeFormate
                ? moment(timeFormate).format('HH:mm')
                : '';

              time24Hour = isValidTimeFormat(time24Hour)
                ? time24Hour
                : data?.end_time;

              let body = {
                ...data,
                type: selected == 0 ? 'auction' : 'fixed_price',
                images: res?.data?.document,
                pickup_location_coordinates: !data?.pickup_available
                  ? data?.pickup_location_coordinates
                  : location
                  ? location
                  : data?.pickup_location_coordinates,

                end_time: time24Hour,
                end_date: concatenateDateTime(selectedEndDate, time24Hour),
                shipping_methods: selectedShippingDetail,
              };

              console.log('test alpha 11');
              ItemForSaleApi(body).then((res: any) => {
                // if (res?.data?.message == 'Listing created successfully') {
                if (res?.data?.message) {
                  setLoading(false);
                  setShowBottomSheetText(res?.data?.message);
                  if (Platform.OS == 'ios') {
                    setTimeout(() => {
                      setShowBottomSheet(true);
                    }, 700);
                  } else {
                    console.log('>>> test 33 ');
                    setShowBottomSheet(true);
                  }
                  // setTimeout(() => {
                  //   dispatch(currentStack(null));
                  //   navigation.reset({
                  //     index: 0,
                  //     routes: [{name: 'HomeContainer'}],
                  //   });
                  //   setShowBottomSheet(false);
                  // }, 2000);
                } else {
                  isUploading.current = false;
                  console.log('something went wrong');
                  setLoading(false);
                  setReload(reLaod + 1);
                }
              });
            } else {
              isUploading.current = false;
              setLoading(false);
              setReload(reLaod + 1);
            }
          })
          .catch(() => {
            isUploading.current = false;
            setLoading(false);
            setReload(reLaod + 1);
          });
      }
    }
  };

  const DeleteProduct = () => {
    try {
      deleteProduct(id).then(res => {
        if (res.data.message) {
          navigation.goBack();
        }
      });
    } catch (error) {}
  };

  const withdrawList = () => {
    setLoading(true);
    console.log('>>>validationsMesssages() ', validationsMesssages());

    if (withdrawn == true) {
      let time24Hour = timeFormate ? moment(timeFormate).format('HH:mm') : '';

      time24Hour = isValidTimeFormat(time24Hour) ? time24Hour : data?.end_time;

      let tempBody = {
        id: id,
        body: {
          ...data,
          type: selected == 0 ? 'auction' : 'fixed_price',
          pickup_location_coordinates: !data?.pickup_available
            ? data?.pickup_location_coordinates
            : location
            ? location
            : data?.pickup_location_coordinates,
          status: 'withdrawn',

          end_time: time24Hour,
          end_date: concatenateDateTime(selectedEndDate, time24Hour),

          shipping_methods: selectedShippingDetail,
        },
      };

      console.log('test alpha 22');
      updateProduct(tempBody).then((res: any) => {
        setLoading(false);
        // if (res?.data?.message == 'Item updated successfully') {
        if (res?.data?.message) {
          setLoading(false);
          setShowBottomSheetText(res?.data?.message);
          if (Platform.OS == 'ios') {
            setTimeout(() => {
              setShowBottomSheet(true);
            }, 700);
          } else {
            console.log('>>> test 44 ');
            setShowBottomSheet(true);
          }
          // setTimeout(() => {
          //   setShowBottomSheet(false);
          //   navigation?.goBack();
          // }, 5000);
        } else {
          console.log('something went wrong');

          isUploading.current = false;
          setLoading(false);
          setReload(reLaod + 1);
        }
      });
    } else {
      let time24Hour = timeFormate ? moment(timeFormate).format('HH:mm') : '';

      time24Hour = isValidTimeFormat(time24Hour) ? time24Hour : data?.end_time;
      let tempBody = {
        id: id,
        body: {
          ...data,
          type: selected == 0 ? 'auction' : 'fixed_price',
          pickup_location_coordinates: !data?.pickup_available
            ? data?.pickup_location_coordinates
            : location
            ? location
            : data?.pickup_location_coordinates,

          end_time: time24Hour,
          end_date: concatenateDateTime(selectedEndDate, time24Hour),
          status: 'active',
          shipping_methods: selectedShippingDetail,
        },
      };

      console.log('test alpha 33');
      updateProduct(tempBody).then((res: any) => {
        setLoading(false);
        // setShowBottomSheet(true);
        // if (res?.data?.message == 'Item updated successfully') {
        if (res?.data?.message) {
          setLoading(false);
          setShowBottomSheetText(res?.data?.message);
          if (Platform.OS == 'ios') {
            setTimeout(() => {
              setShowBottomSheet(true);
            }, 700);
          } else {
            console.log('>>> test 55 ');
            setShowBottomSheet(true);
          }
          // setTimeout(() => {
          //   setShowBottomSheet(false);
          //   navigation?.goBack();
          // }, 5000);
        } else {
          console.log('something went wrong');

          isUploading.current = false;
          setLoading(false);
          setReload(reLaod + 1);
        }
      });
    }
  };

  const userCheckPermissions = () => {
    return (
      <View
        style={[
          Layout.fullWidth,
          Layout.alignItemsCenter,
          Gutters.smallPadding,
          {
            borderRadius: 6,
            backgroundColor: Colors.white,
          },
        ]}>
        <Text style={[Fonts.poppinSemiBold25, {color: Colors.black_232C28}]}>
          {'Subscription Alert!'}
        </Text>
        <Text
          style={[
            Fonts.poppinMed16,
            Gutters.tinyTMargin,
            {color: Colors.dark_gray_676C6A, textAlign: 'center'},
          ]}>
          {user_permissions?.message}
        </Text>
        <View
          style={[
            Gutters.smallTMargin,
            Layout.selfCenter,
            Layout.row,
            Layout.alignItemsCenter,
          ]}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setIsShowUserPermissionDialog(false);
              Platform.OS == 'android'
                ? navigation.navigate('AccountSetting')
                : Linking.openURL(FE_URL);
              dispatch(storeUserCheckPermissons({}));
            }}
            style={[
              Gutters.tinyPadding,
              Gutters.xTinyPadding,
              Layout.center,
              {
                backgroundColor: Colors.primary,
                borderRadius: 6,
                width: 150,
              },
            ]}>
            <Text style={[Fonts.poppinSemiBold14, {color: Colors.white}]}>
              {Platform.OS == 'android'
                ? t('common:go_to_setting')
                : 'Go to Web App'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setIsShowUserPermissionDialog(false);
              navigation.pop();
              dispatch(storeUserCheckPermissons({}));
            }}
            style={[
              Gutters.tinyPadding,
              Layout.center,
              Gutters.xTinyPadding,
              Gutters.tinyLMargin,
              {
                backgroundColor: Colors.dark_gray_676C6A,
                borderRadius: 6,
                width: 150,
              },
            ]}>
            <Text style={[Fonts.poppinSemiBold14, {color: Colors.white}]}>
              {t('common:cancel')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  const shippingMethodsCheck = () => {
    return (
      <View
        style={[
          Layout.fullWidth,
          Layout.alignItemsCenter,
          Gutters.smallPadding,
          {
            borderRadius: 6,
            backgroundColor: Colors.white,
          },
        ]}>
        <Text style={[Fonts.poppinSemiBold25, {color: Colors.black_232C28}]}>
          {t('common:shipping_options_missing')}
        </Text>
        <Text
          style={[
            Fonts.poppinMed16,
            Gutters.tinyTMargin,
            {color: Colors.dark_gray_676C6A, textAlign: 'center'},
          ]}>
          {t(
            'common:please_navigate_to_the_payment_options_tab_in_your_settings_to_select_your_shipping_options',
          )}
        </Text>
        <View
          style={[
            Gutters.smallTMargin,
            Layout.selfCenter,
            Layout.row,
            Layout.alignItemsCenter,
          ]}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              dispatch(setShippingMethods(false));
              navigation.navigate('AccountSetting');
            }}
            style={[
              Gutters.tinyPadding,
              Gutters.xTinyPadding,
              Layout.center,
              {
                backgroundColor: Colors.primary,
                borderRadius: 6,
                width: 150,
              },
            ]}>
            <Text style={[Fonts.poppinSemiBold14, {color: Colors.white}]}>
              {t('common:go_to_setting')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              dispatch(setShippingMethods(false));
            }}
            style={[
              Gutters.tinyPadding,
              Layout.center,
              Gutters.xTinyPadding,
              Gutters.tinyLMargin,
              {
                backgroundColor: Colors.dark_gray_676C6A,
                borderRadius: 6,
                width: 150,
              },
            ]}>
            <Text style={[Fonts.poppinSemiBold14, {color: Colors.white}]}>
              {t('common:cancel')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  const deleteItemForSaleProductPopUp = () => {
    return (
      <View
        style={[
          Layout.fullWidth,
          Layout.alignItemsCenter,
          Gutters.smallPadding,
          {
            borderRadius: 6,
            backgroundColor: Colors.white,
          },
        ]}>
        <Images.svg.dustbinRed.default />
        <Text
          style={[
            Fonts.poppinSemiBold25,
            Gutters.tinyVMargin,
            {color: Colors.black_232C28},
          ]}>
          {t('common:delete_item')}
        </Text>
        <Text
          style={[
            Fonts.poppinMed16,
            Gutters.tinyTMargin,
            {color: Colors.dark_gray_676C6A, textAlign: 'center'},
          ]}>
          {t('common:are_you_sure_you_want_to_delete')}
        </Text>
        <View
          style={[
            Gutters.smallTMargin,
            Layout.selfCenter,
            Layout.row,
            Layout.alignItemsCenter,
          ]}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              dispatch(setDeleteItemForSale(false));
            }}
            style={[
              Gutters.xTinyPadding,
              Layout.center,
              {
                backgroundColor: 'transparent',
                borderRadius: 6,
                borderWidth: 1,
                borderColor: Colors.black_232C28,
                width: 150,
              },
            ]}>
            <Text
              style={[Fonts.poppinSemiBold14, {color: Colors.black_232C28}]}>
              {t('common:cancel')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              dispatch(setDeleteItemForSale(false));
              DeleteProduct();
            }}
            style={[
              Gutters.tinyPadding,
              Layout.center,
              Gutters.xTinyPadding,
              Gutters.tinyLMargin,
              {
                backgroundColor: Colors.red,
                borderRadius: 6,

                width: 150,
              },
            ]}>
            <Text
              style={[
                Fonts.poppinSemiBold14,
                {textTransform: 'capitalize', color: Colors.white},
              ]}>
              {t('common:delete')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  const withDrawItemForSalePopUp = () => {
    return (
      <View
        style={[
          Layout.fullWidth,
          Layout.alignItemsCenter,
          Gutters.smallPadding,
          {
            borderRadius: 6,
            backgroundColor: Colors.white,
          },
        ]}>
        <Images.svg.questionMarkCircle.default
          fill={Colors.primary}
          width={80}
        />
        <Text
          style={[
            Fonts.poppinSemiBold20,
            Gutters.tinyVMargin,
            {color: Colors.black_232C28, textAlign: 'center'},
          ]}>
          {withdrawn
            ? 'Are you sure you want to Withdraw List'
            : 'Are you sure you want to Re List'}
        </Text>
        {/* <Text
          style={[
            Fonts.poppinMed16,
            Gutters.tinyTMargin,
            {color: Colors.dark_gray_676C6A, textAlign: 'center'},
          ]}>
          {t('common:are_you_sure_you_want_to_delete')}
        </Text> */}
        <View
          style={[
            Gutters.smallTMargin,
            Layout.selfCenter,
            Layout.row,
            Layout.alignItemsCenter,
          ]}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              dispatch(setWithDrawItemForSale(false));
            }}
            style={[
              Gutters.xTinyPadding,
              Layout.center,
              {
                backgroundColor: 'transparent',
                borderRadius: 6,
                borderWidth: 1,
                borderColor: Colors.black_232C28,
                width: 150,
              },
            ]}>
            <Text
              style={[Fonts.poppinSemiBold14, {color: Colors.black_232C28}]}>
              {t('common:cancel')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              console.log('found');
              withdrawList();
              dispatch(setWithDrawItemForSale(false));
            }}
            style={[
              Gutters.tinyPadding,
              Layout.center,
              Gutters.xTinyPadding,
              Gutters.tinyLMargin,
              {
                backgroundColor: Colors.primary,
                borderRadius: 6,

                width: 150,
              },
            ]}>
            <Text
              style={[
                Fonts.poppinSemiBold14,
                {textTransform: 'capitalize', color: Colors.white},
              ]}>
              {t('common:yes')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  const updateItemForSalePopUp = () => {
    return (
      <View
        style={[
          Layout.fullWidth,
          Layout.alignItemsCenter,
          Gutters.smallPadding,
          {
            borderRadius: 6,
            backgroundColor: Colors.white,
          },
        ]}>
        <Images.svg.questionMarkCircle.default
          fill={Colors.primary}
          width={80}
        />
        <Text
          style={[
            Fonts.poppinSemiBold20,
            Gutters.tinyVMargin,
            {color: Colors.black_232C28, textAlign: 'center'},
          ]}>
          {t('common:are_you_sure_you_want_to_update_this_edit')}
        </Text>
        {/* <Text
          style={[
            Fonts.poppinMed16,
            Gutters.tinyTMargin,
            {color: Colors.dark_gray_676C6A, textAlign: 'center'},
          ]}>
          {t('common:are_you_sure_you_want_to_delete')}
        </Text> */}
        <View
          style={[
            Gutters.smallTMargin,
            Layout.selfCenter,
            Layout.row,
            Layout.alignItemsCenter,
          ]}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              dispatch(setUpdateItemForSale(false));
            }}
            style={[
              Gutters.xTinyPadding,
              Layout.center,
              {
                backgroundColor: 'transparent',
                borderRadius: 6,
                borderWidth: 1,
                borderColor: Colors.black_232C28,
                width: 150,
              },
            ]}>
            <Text
              style={[Fonts.poppinSemiBold14, {color: Colors.black_232C28}]}>
              {t('common:cancel')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              dispatch(setUpdateItemForSale(false)), submitUpdateItemForSale();
            }}
            style={[
              Gutters.tinyPadding,
              Layout.center,
              Gutters.xTinyPadding,
              Gutters.tinyLMargin,
              {
                backgroundColor: Colors.primary,
                borderRadius: 6,

                width: 150,
              },
            ]}>
            <Text
              style={[
                Fonts.poppinSemiBold14,
                {textTransform: 'capitalize', color: Colors.white},
              ]}>
              {t('common:yes')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const handleSettingData = (field: any, value: any) => {
    if (
      field == 'pickup_location_coordinates' &&
      !!value?.lng &&
      !!value?.lat
    ) {
      setLocation(value);
    } else {
      field != 'pickup_location_coordinates' &&
        setData({...data, [field]: value});
      console.log('>>> CAlled', field, value);
    }

    if (!!error?.field || !!error?.message) {
      setError({
        field: '',
        message: '',
      });
    }
  };

  return (
    <View>
      <TouchableOpacity
        onPress={Keyboard.dismiss}
        accessible={false}
        activeOpacity={1}>
        <View>
          <View style={[Layout.row]}>
            <Text
              style={[Fonts.poppinSemiBold24, {color: Colors.black_232C28}]}>
              {t('common:photos')}
            </Text>
            <Text
              style={[
                Fonts.poppinMed18,
                Gutters.smallLMargin,
                {color: Colors.black_232C28},
              ]}>
              {data?.images?.length || '0'}/20
            </Text>
          </View>
          <TextRegular
            text={t('common:you_can_add_up_to_10_photos')}
            textStyle={[
              Fonts.poppinReg18,
              Gutters.tinyTMargin,
              {color: Colors.black_232C28},
            ]}
          />
        </View>
        <TakePictures
          selected={data?.images}
          setSelectedImage={(arr: any) => {
            handleSettingData('images', arr);
          }}
          style={{
            borderColor:
              error.field == 'itemForSaleProduct.images'
                ? Colors.red
                : Colors.gray_C9C9C9,
          }}
        />

        {error.field === 'itemForSaleProduct.images' && (
          <TextRegular
            text={error.message}
            textStyle={[
              Layout.textTransfromNone,
              {color: Colors.red, marginLeft: sHight(1)},
            ]}
          />
        )}

        <TextSemiBold
          text={t('common:required')}
          textStyle={[
            Fonts.poppinSemiBold24,
            Gutters.smallTMargin,
            {color: Colors.black_232C28},
          ]}
        />

        <TextRegular
          text={t('common:be_as_descriptive_as_possible')}
          textStyle={[
            Fonts.poppinReg18,
            Gutters.tinyBMargin,
            {textTransform: 'none', color: Colors.black_232C28},
          ]}
        />
        <View style={[Layout.wrap, Gutters.tinyTMargin]}>
          <CustomInput
            headingText={t('common:title')}
            headingTextStyle={[Fonts.poppinMed18, {color: Colors.black_232C28}]}
            inputProps={{
              onChangeText: t => {
                handleSettingData('title', t);
              },
              value: data?.title,
              placeholderTextColor: Colors.light_grayF4F4F4,
            }}
            inputStyle={{
              color: Colors.dark_gray_676C6A,
            }}
            backgroundStyle={[
              {
                borderWidth: 1,
                borderColor:
                  error.field === 'itemForSaleProduct.title'
                    ? Colors.red
                    : Colors.gray_C9C9C9,
                backgroundColor: Colors.light_grayF4F4F4,
              },
            ]}
            placeholder={t('common:email_phone')}
            showPassword={false}>
            <TextMedium text="*" textStyle={[{color: Colors.red_E34040}]} />
          </CustomInput>
          {error.field === 'itemForSaleProduct.title' && (
            <TextRegular
              text={error.message}
              textStyle={[
                Layout.textTransfromNone,
                {
                  color: Colors.red,
                  marginLeft: sHight(1),
                },
              ]}
            />
          )}
        </View>
        <View style={[Gutters.tinyTMargin]}>
          <CustomDropDown
            data={categories?.flatMap(item => [
              {key: item?.name, value: item?._id},
            ])}
            selectedTextStyle={{color: Colors.dark_gray_676C6A}}
            headingTextStyle={[
              Fonts.poppinMed18,
              {color: Colors.black_232C28, textTransform: 'capitalize'},
            ]}
            customStyle={[
              {
                backgroundColor: Colors.light_grayF4F4F4,
                borderWidth: 1,
                borderColor:
                  error.field === 'itemForSaleProduct.catagory'
                    ? Colors.red
                    : Colors.gray_C9C9C9,
              },
            ]}
            value={isEdit ? getNameById(data?.category) : data?.catagory}
            setSelected={t => {
              handleSettingData('category', t);
            }}
            placeholder={t('common:select')}
            headingText={t('common:catagory')}
            itemStyle={[{backgroundColor: Colors.light_grayF4F4F4}]}>
            <TextMedium text="*" textStyle={[{color: Colors.red_E34040}]} />
          </CustomDropDown>

          {error.field === 'itemForSaleProduct.catagory' && (
            <TextRegular
              text={error.message}
              textStyle={[
                Layout.textTransfromNone,
                {
                  color: Colors.red,
                  marginLeft: sHight(1),
                },
              ]}
            />
          )}
        </View>
        <View style={[Gutters.tinyTMargin]}>
          <CustomDropDown
            data={subCategories?.flatMap(item => [
              {key: item?.name, value: item?._id},
            ])}
            selectedTextStyle={{color: Colors.dark_gray_676C6A}}
            headingTextStyle={[Fonts.poppinMed18, {color: Colors.black_232C28}]}
            customStyle={[
              {
                backgroundColor: Colors.light_grayF4F4F4,
                borderWidth: 1,
                borderColor:
                  error.field === 'itemForSaleProduct.subCatagory'
                    ? Colors.red
                    : Colors.gray_C9C9C9,
              },
            ]}
            value={
              isEdit
                ? getSubCategoryName(data?.category, data?.sub_category)
                : getSubCategoryName(data?.category, data?.sub_category)
            }
            setSelected={t => {
              handleSettingData('sub_category', t);
            }}
            placeholder={t('common:select')}
            headingText={t('common:sub_catagory')}
            itemStyle={[{backgroundColor: Colors.light_grayF4F4F4}]}>
            <TextMedium text="*" textStyle={[{color: Colors.red_E34040}]} />
          </CustomDropDown>
          {error.field === 'itemForSaleProduct.subCatagory' && (
            <TextRegular
              text={error.message}
              textStyle={[
                Layout.textTransfromNone,
                {
                  color: Colors.red,
                  marginLeft: sHight(1),
                },
              ]}
            />
          )}
        </View>

        <View style={[Layout.wrap, Gutters.tinyTMargin]}>
          <CustomInput
            headingText={t('common:make')}
            headingTextStyle={[Fonts.poppinMed18, {color: Colors.black_232C28}]}
            inputProps={{
              onChangeText: t => {
                handleSettingData('make', t);
              },
              keyboardType: 'default',
              value: data?.make,
              placeholderTextColor: Colors.light_grayF4F4F4,
            }}
            inputStyle={{
              color: Colors.dark_gray_676C6A,
            }}
            backgroundStyle={[
              {
                borderWidth: 1,
                borderColor: Colors.gray_C9C9C9,
                backgroundColor: Colors.light_grayF4F4F4,
              },
            ]}
            placeholder={t('common:email_phone')}
            showPassword={false}
          />
        </View>
        <View style={[Layout.wrap, Gutters.tinyTMargin]}>
          <CustomInput
            headingText={t('common:model')}
            headingTextStyle={[Fonts.poppinMed18, {color: Colors.black_232C28}]}
            inputProps={{
              onChangeText: t => handleSettingData('model', t),

              value: data?.model,
              placeholderTextColor: Colors.light_grayF4F4F4,
              keyboardType: 'default',
            }}
            inputStyle={{
              color: Colors.dark_gray_676C6A,
            }}
            backgroundStyle={[
              {
                borderWidth: 1,
                borderColor: Colors.gray_C9C9C9,
                backgroundColor: Colors.light_grayF4F4F4,
              },
            ]}
            placeholder={t('common:email_phone')}
            showPassword={false}
          />
          {/* {touched.model && errors.model && (
                  <TextRegular
                    text={errors.model}
                    textStyle={[
                      Layout.textTransfromNone,
                      {
                        color: Colors.red,
                        marginLeft: sHight(1),
                      },
                    ]}
                  />
                )} */}
        </View>
        <View style={[Gutters.tinyTMargin]}>
          <CustomDropDown
            data={dropdownCondition}
            selectedTextStyle={{color: Colors.dark_gray_676C6A}}
            headingTextStyle={[Fonts.poppinMed18, {color: Colors.black_232C28}]}
            customStyle={[
              {
                backgroundColor: Colors.light_grayF4F4F4,
                borderWidth: 1,
                borderColor:
                  error.field === 'itemForSaleProduct.condition'
                    ? Colors.red
                    : Colors.gray_C9C9C9,
              },
            ]}
            value={
              data?.condition === dropdownCondition[0]?.value
                ? dropdownCondition[0]?.key
                : data?.condition === dropdownCondition[1]?.value
                ? dropdownCondition[1]?.key
                : ''
            }
            setSelected={t => {
              handleSettingData('condition', t);
            }}
            placeholder={t('common:select')}
            headingText={t('common:condition')}
            itemStyle={[{backgroundColor: Colors.light_grayF4F4F4}]}>
            <TextMedium text="*" textStyle={[{color: Colors.red_E34040}]} />
          </CustomDropDown>
          {error.field === 'itemForSaleProduct.condition' && (
            <TextRegular
              text={error.message}
              textStyle={[
                Layout.textTransfromNone,

                {
                  color: Colors.red,
                  marginLeft: sHight(1),
                },
              ]}
            />
          )}
        </View>

        {selected === 1 ? (
          <View style={[Layout.wrap, Gutters.tinyTMargin]}>
            <CustomInput
              editable={
                !(
                  (edit_single_listing_data?.offers_count > 0 &&
                    edit_single_listing_data?.status != 'expired') ||
                  (edit_single_listing_data?.type === 'auction' &&
                    edit_single_listing_data?.auction_data.bids_count > 0 &&
                    edit_single_listing_data?.reserve_price <=
                      edit_single_listing_data?.auction_data.current_bid)
                )
              }
              headingText={t('common:fixed_price_offer')}
              headingTextStyle={[
                Fonts.poppinMed18,
                {color: Colors.black_232C28},
              ]}
              inputProps={{
                onChangeText: t =>
                  handleSettingData(
                    'fixed_price_offer',
                    selected === 1 && t ? Number(t) : null,
                  ),
                value: data?.fixed_price_offer
                  ? data?.fixed_price_offer?.toString()
                  : '',
                placeholderTextColor: Colors.light_grayF4F4F4,
                keyboardType: 'number-pad',
              }}
              inputStyle={{
                color: Colors.dark_gray_676C6A,
              }}
              backgroundStyle={[
                {
                  borderWidth: 1,
                  borderColor:
                    error.field === 'itemForSaleProduct.fixed_price_offer'
                      ? Colors.red
                      : Colors.gray_C9C9C9,
                  backgroundColor: Colors.light_grayF4F4F4,
                },
              ]}
              placeholder={t('common:email_phone')}
              showPassword={false}>
              <TextMedium text="*" textStyle={[{color: Colors.red_E34040}]} />
            </CustomInput>
            {error.field === 'itemForSaleProduct.fixed_price_offer' && (
              <TextRegular
                text={error.message}
                textStyle={[
                  {
                    color: Colors.red,
                    marginLeft: sHight(1),
                    textTransform: 'none',
                  },
                ]}
              />
            )}
          </View>
        ) : (
          <>
            <View style={[Layout.wrap, Gutters.tinyTMargin]}>
              <CustomInput
                // editable={
                //   !(
                //     edit_single_listing_data?.type == 'auction' &&
                //     (edit_single_listing_data?.auction_data?.bids_count > 0 ||
                //       edit_single_listing_data?.offers_count > 0)
                //   )
                // }
                editable={
                  !(
                    (edit_single_listing_data?.offers_count > 0 &&
                      edit_single_listing_data?.status != 'expired') ||
                    (edit_single_listing_data?.type === 'auction' &&
                      edit_single_listing_data?.auction_data.bids_count > 0 &&
                      edit_single_listing_data?.reserve_price <=
                        edit_single_listing_data?.auction_data.current_bid)
                  )
                }
                headingText={t('common:start_price')}
                headingTextStyle={[
                  Fonts.poppinMed18,
                  {color: Colors.black_232C28},
                ]}
                inputProps={{
                  onChangeText: t =>
                    handleSettingData('start_price', Number(t)),
                  value: data?.start_price ? data?.start_price?.toString() : '',
                  keyboardType: 'number-pad',
                  placeholderTextColor: Colors.light_grayF4F4F4,
                }}
                inputStyle={{
                  color: Colors.dark_gray_676C6A,
                }}
                backgroundStyle={[
                  {
                    borderWidth: 1,
                    borderColor:
                      error.field === 'itemForSaleProduct.start_price'
                        ? Colors.red
                        : Colors.gray_C9C9C9,
                    backgroundColor: Colors.light_grayF4F4F4,
                  },
                ]}
                placeholder={t('common:email_phone')}
                showPassword={false}>
                <TextMedium text="*" textStyle={[{color: Colors.red_E34040}]} />
              </CustomInput>
              {error.field === 'itemForSaleProduct.start_price' && (
                <TextRegular
                  text={error.message}
                  textStyle={[
                    {
                      color: Colors.red,
                      marginLeft: sHight(1),
                      textTransform: 'none',
                    },
                  ]}
                />
              )}
            </View>
            <View style={[Layout.wrap, Gutters.tinyTMargin]}>
              <CustomInput
                // editable={
                //   !(
                //     edit_single_listing_data?.type == 'auction' &&
                //     (edit_single_listing_data?.auction_data?.bids_count > 0 ||
                //       edit_single_listing_data?.offers_count > 0)
                //   )
                // }
                editable={
                  !(
                    (edit_single_listing_data?.offers_count > 0 &&
                      edit_single_listing_data?.status != 'expired') ||
                    (edit_single_listing_data?.type === 'auction' &&
                      edit_single_listing_data?.auction_data.bids_count > 0 &&
                      edit_single_listing_data?.reserve_price <=
                        edit_single_listing_data?.auction_data.current_bid)
                  )
                }
                headingText={`${t('common:reserve_price')}`}
                headingTextStyle={[
                  Fonts.poppinMed18,
                  {color: Colors.black_232C28},
                ]}
                inputProps={{
                  onChangeText: t =>
                    handleSettingData('reserve_price', t ? Number(t) : null),
                  value: data?.reserve_price
                    ? data?.reserve_price?.toString()
                    : '',
                  keyboardType: 'number-pad',
                  placeholderTextColor: Colors.light_grayF4F4F4,
                }}
                inputStyle={{
                  color: Colors.dark_gray_676C6A,
                }}
                backgroundStyle={[
                  {
                    borderWidth: 1,
                    borderColor: Colors.gray_C9C9C9,
                    backgroundColor: Colors.light_grayF4F4F4,
                  },
                ]}
                placeholder={t('common:email_phone')}
                showPassword={false}>
                <TextMedium
                  text="(optional)"
                  textStyle={[
                    Fonts.poppinMed16,
                    Gutters.littleLMargin,
                    {color: Colors.black_232C28},
                  ]}
                />
              </CustomInput>
            </View>
            <View style={[Layout.wrap, Gutters.tinyTMargin]}>
              <CustomInput
                // editable={
                //   !(
                //     edit_single_listing_data?.type == 'auction' &&
                //     (edit_single_listing_data?.auction_data?.bids_count > 0 ||
                //       edit_single_listing_data?.offers_count > 0)
                //   )
                // }
                editable={
                  !(
                    (edit_single_listing_data?.offers_count > 0 &&
                      edit_single_listing_data?.status != 'expired') ||
                    (edit_single_listing_data?.type === 'auction' &&
                      edit_single_listing_data?.auction_data.bids_count > 0 &&
                      edit_single_listing_data?.reserve_price <=
                        edit_single_listing_data?.auction_data.current_bid)
                  )
                }
                headingText={`${t('common:buy_now_price')}`}
                headingTextStyle={[
                  Fonts.poppinMed18,
                  {color: Colors.black_232C28},
                ]}
                inputProps={{
                  onChangeText: t => {
                    handleSettingData('buy_now_price', Number(t));
                  },
                  // dispatch(
                  //   setItemForSale({
                  //     buy_now_price: Number(itemForSale?.fixed_price_offer),
                  //   }),
                  // ),

                  value: data?.buy_now_price
                    ? data?.buy_now_price?.toString()
                    : '',
                  keyboardType: 'number-pad',
                  placeholderTextColor: Colors.light_grayF4F4F4,
                }}
                inputStyle={{
                  color: Colors.dark_gray_676C6A,
                }}
                backgroundStyle={[
                  {
                    borderWidth: 1,
                    borderColor:
                      error.field === 'itemForSaleProduct.buy_now_price'
                        ? Colors.red
                        : Colors.gray_C9C9C9,
                    backgroundColor: Colors.light_grayF4F4F4,
                  },
                ]}
                placeholder={t('common:email_phone')}
                showPassword={false}>
                <TextMedium
                  text="(optional)"
                  textStyle={[
                    Fonts.poppinMed16,
                    Gutters.littleLMargin,
                    {color: Colors.black_232C28},
                  ]}
                />
              </CustomInput>
              {error.field === 'itemForSaleProduct.buy_now_price' && (
                <TextRegular
                  text={error.message}
                  textStyle={[
                    Layout.textTransfromNon,
                    {
                      color: Colors.red,
                      marginLeft: sHight(1),
                    },
                  ]}
                />
              )}
            </View>
          </>
        )}

        <View style={[Layout.wrap, Gutters.tinyTMargin]}>
          <CustomInput
            headingText={`${t('common:description')}`}
            headingTextStyle={[Fonts.poppinMed18, {color: Colors.black_232C28}]}
            inputProps={{
              onChangeText: t => handleSettingData('description', t),

              value: data?.description,
              multiline: true,
              placeholderTextColor: Colors.light_grayF4F4F4,
            }}
            backgroundStyle={[
              {
                height: 200,
                borderWidth: 1,
                borderColor:
                  error.field === 'itemForSaleProduct.description'
                    ? Colors.red
                    : Colors.gray_C9C9C9,
                backgroundColor: Colors.light_grayF4F4F4,
              },
            ]}
            inputStyle={[
              {
                paddingLeft: 0,
                color: Colors.dark_gray_676C6A,
                textAlignVertical: 'top',
              },
            ]}
            placeholder={t('common:email_phone')}
            showPassword={false}>
            <TextMedium text="*" textStyle={[{color: Colors.red_E34040}]} />
          </CustomInput>
          {error.field === 'itemForSaleProduct.description' && (
            <TextRegular
              text={error.message}
              textStyle={[
                {
                  color: Colors.red,
                  marginLeft: sHight(1),
                  textTransform: 'none',
                },
              ]}
            />
          )}
        </View>
        <View
          style={[
            i18next.language === 'en' ? Layout.row : Layout.rowReverse,
            Layout.alignItemsCenter,
            Gutters.tinyVMargin,
            Layout.justifyContentBetween,
          ]}>
          <TextMedium
            text={t('common:pick_up_available')}
            textStyle={[Fonts.poppinMed18, {color: Colors.black_232C28}]}
          />
          <CustomSwitch
            selected={data?.pickup_available}
            setSelected={v => {
              if (v == false) {
                setData({
                  ...data,
                  pickup_location_coordinates: {
                    lat: null,
                    lng: null,
                  },
                  pickup_location: '',
                  pickup_available: v,
                });
                setLocation(null);
              } else {
                handleSettingData('pickup_available', v);
              }
            }}
          />
        </View>
        <TextMedium
          text={t('common:pick_up_location')}
          textStyle={[
            Fonts.poppinMed18,
            Gutters.tinyBPadding,
            {color: Colors.black_232C28},
          ]}
        />
        <>
          <CustomGooglePlaces
            value={data?.pickup_location}
            editable={data?.pickup_available}
            setFieldValue={(details: any) => {
              handleSettingData(
                'pickup_location_coordinates',
                details?.geometry?.location,
              );
              setAddressMatch(details?.shortLocation);
            }}
            setPickup={v => {
              handleSettingData('pickup_location', v ? v : '');
              // setScrollEnabled(true);
            }}
            // textInputProps={{
            //   onFocus: () => {
            //     setScrollEnabled && setScrollEnabled(false);
            //   },
            //   onBlur: () => setScrollEnabled && setScrollEnabled(true),
            // }}
          />
        </>
        {error.field === 'itemForSaleProduct.pickup_location' && (
          <TextRegular
            text={error.message}
            textStyle={[
              {
                color: Colors.red,
                marginLeft: sHight(1),
                textTransform: 'none',
              },
            ]}
          />
        )}

        <View style={[Gutters.tinyVMargin]}>
          <CustomDropDown
            data={dropdownPaymentOption}
            leftIcon={true}
            iconName={'wallet'}
            selectedTextStyle={{color: Colors.dark_gray_676C6A}}
            headingTextStyle={[Fonts.poppinMed18, {color: Colors.black_232C28}]}
            customStyle={[
              {
                backgroundColor: Colors.light_grayF4F4F4,
                borderWidth: 1,
                borderColor:
                  error?.field == 'itemForSaleProduct.payment_option'
                    ? Colors.red
                    : Colors.gray_C9C9C9,
              },
            ]}
            value={
              data?.payment_option == dropdownPaymentOption[0]?.value
                ? dropdownPaymentOption[0]?.key
                : data?.payment_option == dropdownPaymentOption[1]?.value
                ? dropdownPaymentOption[1]?.key
                : data?.payment_option == dropdownPaymentOption[2]?.value
                ? dropdownPaymentOption[2]?.key
                : ''
            }
            setSelected={t => {
              handleSettingData('payment_option', t);
            }}
            placeholder={t('common:select')}
            headingText={t('common:payment_option')}
            itemStyle={[{backgroundColor: Colors.light_grayF4F4F4}]}>
            {/* <TextMedium
                    text="*"
                    textStyle={[{color: Colors.red_E34040}]}
                  /> */}
          </CustomDropDown>
          {error.field === 'itemForSaleProduct.payment_option' && (
            <TextRegular
              text={error.message}
              textStyle={[
                {
                  color: Colors.red,
                  marginLeft: sHight(1),
                  textTransform: 'none',
                },
              ]}
            />
          )}
        </View>

        <View style={[]}>
          <CustomDatePicker
            isShowCross={true}
            setSelectedDate={t => {
              handleSettingData(
                'start_date',
                t ? moment(t).format('YYYY-MM-DD') : '',
              );
              setSelectedStartDate(t);
            }}
            dateProps={{
              minimumDate: new Date(),
              ...(selectedEndDate && {
                maximumDate: new Date(selectedEndDate),
              }),
            }}
            selectDate={selectedStartDate}
            headingText={
              selected === 0
                ? t('common:auction_start_date')
                : t('common:start_date')
            }
            customHeadingStyle={[
              Fonts.poppinMed18,
              {color: Colors.black_232C28},
            ]}
            leftIcon={false}
            rightIcon={true}
            rightIconName="calendar"
            customBackgroundStyle={[
              {
                borderWidth: 1,
                borderColor:
                  error.field === 'itemForSaleProduct.startDate'
                    ? Colors.red
                    : Colors.gray_C9C9C9,
                backgroundColor: Colors.light_grayF4F4F4,
              },
            ]}
            // setScrollEnabled={v => {
            //   setScrollEnabledDate(v);
            //   setScrollEnabled(v);
            // }}
          />
          {error.field === 'itemForSaleProduct.startDate' && (
            <TextRegular
              text={error.message}
              textStyle={[
                {
                  color: Colors.red,
                  marginLeft: sHight(1),
                  textTransform: 'none',
                },
              ]}
            />
          )}
        </View>
        <View style={[Gutters.tinyTMargin]}>
          <CustomDatePicker
            isShowCross={true}
            setSelectedDate={t => {
              handleSettingData(
                'end_date',
                t ? moment(t).format('YYYY-MM-DD') : '',
              );
              setSelectedEndDate(t);
            }}
            dateProps={{
              minimumDate: selectedStartDate
                ? new Date(selectedStartDate)
                : new Date(),
            }}
            selectDate={selectedEndDate}
            headingText={
              selected === 0
                ? t('common:auction_end_date')
                : t('common:end_date')
            }
            customHeadingStyle={[
              Fonts.poppinMed18,
              {color: Colors.black_232C28},
            ]}
            leftIcon={false}
            rightIcon={true}
            rightIconName="calendar"
            customBackgroundStyle={[
              {
                borderWidth: 1,
                borderColor:
                  error.field === 'itemForSaleProduct.endDate'
                    ? Colors.red
                    : Colors.gray_C9C9C9,
                backgroundColor: Colors.light_grayF4F4F4,
              },
            ]}
            // setScrollEnabled={v => {
            //   setScrollEnabledDate(v);
            //   setScrollEnabled(v);
            // }}
          />
          {error.field === 'itemForSaleProduct.endDate' && (
            <TextRegular
              text={error.message}
              textStyle={[
                {
                  color: Colors.red,
                  marginLeft: sHight(1),
                  textTransform: 'none',
                },
              ]}
            />
          )}
        </View>
        <View style={[Gutters.tinyTMargin]}>
          <CustomDatePicker
            isShowCross={true}
            mode="time"
            placeholderText={'--:--,--'}
            setSelectedDate={time => {
              let formattedEndTime = time ? moment(time).format('HH:mm') : '';
              handleSettingData('end_time', formattedEndTime);
              setTimeFormate(time);
              // if (data?.end_date) {
              //   if (formattedEndTime) {
              //     const combinedDateTime = moment(
              //       `${data?.end_date} ${formattedEndTime}`,
              //       'YYYY-MM-DD h:mm A',
              //     ).toISOString();
              //     handleSettingData('end_date', combinedDateTime);
              //     handleSettingData('end_time', formattedEndTime);
              //   } else {
              //     const combinedDateTime = moment(
              //       `${data?.end_date} 00:00`,
              //       'YYYY-MM-DD HH:mm',
              //     ).toISOString();
              //     handleSettingData('end_date', combinedDateTime);
              //     handleSettingData('end_time', formattedEndTime);
              //   }
              // }
            }}
            selectDate={
              isEdit
                ? timeFormate
                  ? moment(timeFormate, 'HH:mm').format()
                  : ''
                : timeFormate
            }
            placeHolderStyle={[{textTransform: 'uppercase'}]}
            headingText={`${t('common:closing_time')}`}
            customHeadingStyle={[
              Fonts.poppinMed18,
              {color: Colors.black_232C28, textTransform: 'capitalize'},
            ]}
            leftIcon={false}
            rightIcon={true}
            rightIconName="clock_"
            customBackgroundStyle={[
              {
                borderWidth: 1,
                borderColor:
                  error.field === 'itemForSaleProduct.endTime'
                    ? Colors.red
                    : Colors.gray_C9C9C9,
                backgroundColor: Colors.light_grayF4F4F4,
              },
            ]}
            // setScrollEnabled={v => {
            //   setScrollEnabledDate(v);
            //   setScrollEnabled(v);
            // }}
          />
          {error.field === 'itemForSaleProduct.endTime' && (
            <TextRegular
              text={error.message}
              textStyle={[
                {
                  color: Colors.red,
                  marginLeft: sHight(1),
                  textTransform: 'none',
                },
              ]}
            />
          )}
        </View>

        <View
          style={[
            Layout.screenWidth,
            Layout.row,
            Layout.alignItemsCenter,
            Layout.justifyContentBetween,
          ]}></View>
        <View style={[Gutters.tinyTMargin]}>
          {/* <CustomDropDown
            data={
              Object.keys(user_data)?.includes('shipping_methods')
                ? user_data?.shipping_methods
                : []
            }
            leftIcon={false}
            iconName={'wallet'}
            selectedTextStyle={{color: Colors.dark_gray_676C6A}}
            headingTextStyle={[Fonts.poppinMed18, {color: Colors.black_232C28}]}
            isShipping={true}
            customStyle={[
              {
                backgroundColor: Colors.light_grayF4F4F4,
                borderWidth: 1,
                borderColor:
                  error.field == 'itemForSaleProduct.shipping'
                    ? Colors.red
                    : Colors.gray_C9C9C9,
              },
            ]}
            value={data?.shipping?.option_name}
            setSelected={t => {
              handleSettingData('shipping', {
                amount: t?.amount,
                description: null,
                option_name: t?.option_name,
                url: null,
                value: t?.value,
              });
              // dispatch(
              //   setItemForSale({
              //     shipping: {
              //       amount: null,
              //       description: null,
              //       option_name: t?.option_name,
              //       url: null,
              //       value: t?.value,
              //     },
              //   }),
              // );
            }}
            placeholder={t('common:select')}
            headingText={t('common:shipping')}
            itemStyle={[{backgroundColor: Colors.light_grayF4F4F4}]}
          /> */}
          <TextMedium
            text={t('common:shipping')}
            textStyle={[
              Fonts.poppinMed18,
              Gutters.littleBMargin,
              Gutters.littleLMargin,
              {color: Colors.black_232C28},
            ]}
          />
          <FlatList
            keyboardShouldPersistTaps={'always'}
            extraData={selectedShippingDetail}
            data={allShippingDetail}
            renderItem={({item, index}) => {
              let foundObjFlag = findFlagById(
                selectedShippingDetail,
                item.value,
              );
              return (
                <>
                  <View
                    style={[
                      Gutters.tinyTMargin,
                      i18next.language === 'en'
                        ? Layout.row
                        : Layout.rowReverse,
                      Layout.alignItemsCenter,
                    ]}>
                    <CustomCheckBox
                      index={index}
                      customStyle={[{borderColor: Colors.primary}]}
                      selected={foundObjFlag?.value ? true : false}
                      setSelected={value => {
                        if (foundObjFlag?.value) {
                          setSelectedShippingDetail(
                            filterItemByValue(
                              selectedShippingDetail,
                              item.value,
                            ),
                          );

                          if (
                            item.value === 'specify_costs' &&
                            error.field == 'itemForSaleProduct.shippingCost'
                          ) {
                            error.field = '';
                            error.message = '';
                            setError(error);
                          }
                        } else {
                          setSelectedShippingDetail(
                            addItem(selectedShippingDetail, item),
                          );
                          if (
                            item.value === 'specify_costs' &&
                            (item.amount == null || item.amount == '')
                          ) {
                            error.field = 'itemForSaleProduct.shippingCost';
                            error.message = 'Please specify shipping cost';
                            setError(error);
                          } else if (
                            error.field == 'itemForSaleProduct.shipping'
                          ) {
                            error.field = '';
                            error.message = '';
                            setError(error);
                          }
                        }

                        // setSelectedShippingDetail
                      }}
                    />
                    <TextRegular
                      text={item?.option_name}
                      textStyle={[
                        Fonts.poppinReg18,
                        Gutters.tinyLMargin,
                        // Gutters.tinyTMargin,
                        {
                          color: Colors.black_232C28,
                          width: sWidth(80),
                          marginTop: 3,
                        },
                      ]}
                    />
                  </View>
                  {item.value === 'specify_costs' && (
                    <View style={[Gutters.regularLMargin, Gutters.tinyTMargin]}>
                      <CustomInput
                        headingText={''}
                        headingTextStyle={[
                          Fonts.poppinMed16,
                          {color: Colors.dark_gray_676C6A},
                        ]}
                        placeholder={t('common:enter_shipping_cost_amount')}
                        backgroundStyle={[
                          {
                            borderWidth: 1,
                            // width: '105%',
                            backgroundColor: Colors.light_grayF4F4F4,
                          },
                        ]}
                        inputProps={{
                          keyboardType: 'numeric',
                          placeholderText: Colors.black_232C28,
                          value: foundObjFlag?.amount
                            ? foundObjFlag?.amount?.toString()
                            : item?.amount
                            ? item?.amount
                            : '',
                          onChangeText: t => {
                            let index = findIndexByValue(
                              selectedShippingDetail,
                              item.value,
                            );
                            if (index > -1) {
                              let tempArray = JSON.parse(
                                JSON.stringify(selectedShippingDetail),
                              );
                              tempArray[index].amount = Number(t);

                              if (
                                t &&
                                item.value === 'specify_costs' &&
                                error.field == 'itemForSaleProduct.shippingCost'
                              ) {
                                error.field = '';
                                error.message = '';
                                setError(error);
                              } else if (!t) {
                                error.field = 'itemForSaleProduct.shippingCost';
                                error.message = 'Please specify shipping cost';
                                setError(error);
                              }

                              setSelectedShippingDetail(tempArray);
                            } else {
                              let index = findIndexByValue(
                                allShippingDetail,
                                item.value,
                              );

                              let tempArray = JSON.parse(
                                JSON.stringify(allShippingDetail),
                              );
                              tempArray[index].amount = Number(t);
                              setAllSelectedShippingDetail(tempArray);
                            }
                          },
                        }}
                      />
                      {error.field === 'itemForSaleProduct.shippingCost' && (
                        <TextRegular
                          text={error.message}
                          textStyle={[
                            {
                              color: Colors.red,
                              marginLeft: sHight(1),
                              textTransform: 'none',
                            },
                          ]}
                        />
                      )}
                    </View>
                  )}
                </>
              );
            }}
          />
          <View style={[Layout.row, Gutters.smallTMargin]}>
            <TextRegular
              text={'Find a price:'}
              textStyle={[
                Fonts.poppinReg18,
                // Gutters.tinyLMargin,
                // Gutters.tinyTMargin,
                {
                  color: Colors.black_232C28,
                  // width: sWidth(20),
                  marginTop: 3,
                },
              ]}
            />
            <TouchableOpacity
              onPress={() => {
                Linking.openURL(
                  'https://www.nzpost.co.nz/tools/rate-finder/sending-nz/parcels',
                );
              }}>
              <TextBold
                text={'www.nzpost.co.nz'}
                textStyle={[
                  Fonts.poppinBold18,
                  Gutters.tinyLMargin,
                  // Gutters.tinyTMargin,

                  {
                    color: Colors.black_232C28,
                    // width: sWidth(20),
                    marginTop: 3,
                    textTransform: 'lowercase',
                  },
                ]}
              />
            </TouchableOpacity>
          </View>
          {error.field === 'itemForSaleProduct.shipping' && (
            <TextRegular
              text={error.message}
              textStyle={[
                {
                  color: Colors.red,
                  marginLeft: sHight(1),
                  textTransform: 'none',
                },
              ]}
            />
          )}
        </View>

        <View
          style={[
            Gutters.smallVMargin,
            i18next.language === 'en' ? Layout.row : Layout.rowReverse,
            Layout.alignItemsCenter,
            Layout.justifyContentBetween,
          ]}>
          <View style={{width: '70%'}}>
            <TextMedium
              text={t('common:show_my_phone_number_in_the_listing')}
              textStyle={[
                Fonts.poppinMed18,
                Layout.textTransfromNone,
                {
                  color: Colors.black_232C28,
                },
              ]}
            />
          </View>
          <CustomSwitch
            selected={data?.show_phone}
            setSelected={v => {
              handleSettingData('show_phone', v);
            }}
          />
        </View>
        <View
          style={[
            i18next.language === 'en' ? Layout.row : Layout.rowReverse,
            Layout.alignItemsCenter,
            Layout.justifyContentBetween,
          ]}>
          <TextMedium
            text={t('common:make_an_offer')}
            textStyle={[
              Fonts.poppinMed18,
              {textTransform: 'none', color: Colors.black_232C28},
            ]}
          />
          <CustomSwitch
            selected={data?.make_an_offer}
            setSelected={v => {
              handleSettingData('make_an_offer', v);
            }}
          />
        </View>
        <View style={[Gutters.mediumVMargin, Layout.overflow]}>
          {user_permissions?.is_allowed == true || isEdit ? (
            <CustomButton
              disabled={isUploading.current}
              onPress={
                isUploading.current === true
                  ? () => {
                      // setTimeout(() => {
                      //   isUploading.current = false;
                      //   setReload(reLaod + 1);
                      // }, 2000);
                    }
                  : submitItemForSaleProduct
              }
              btnStyle={[{backgroundColor: Colors.primary}]}
              text={isEdit ? t('common:update') : t('common:submit')}
              textStyle={[Fonts.poppinBold22, {color: Colors.white}]}
            />
          ) : null}
          {isEdit && (
            <View
              style={[
                Gutters.xTinyVMargin,
                Layout.justifyContentBetween,
                {
                  flexDirection: 'column',
                },
              ]}>
              <CustomButton
                disabled={
                  (edit_single_listing_data?.offers_count > 0 &&
                    edit_single_listing_data?.status != 'expired') ||
                  (edit_single_listing_data?.type === 'auction' &&
                    edit_single_listing_data?.auction_data.bids_count > 0 &&
                    edit_single_listing_data?.reserve_price <=
                      edit_single_listing_data?.auction_data.current_bid)
                }
                onPress={() => dispatch(setDeleteItemForSale(true))}
                btnStyle={[
                  {
                    backgroundColor: !(
                      (edit_single_listing_data?.offers_count > 0 &&
                        edit_single_listing_data?.status != 'expired') ||
                      (edit_single_listing_data?.type === 'auction' &&
                        edit_single_listing_data?.auction_data.bids_count > 0 &&
                        edit_single_listing_data?.reserve_price <=
                          edit_single_listing_data?.auction_data.current_bid)
                    )
                      ? Colors.dark_gray_676C6A
                      : Colors.gray_d3d3d3,
                  },
                ]}
                text={t('common:delete')}
                textStyle={[Fonts.poppinSemiBold24, {color: Colors.white}]}
              />
              <CustomButton
                disabled={
                  (edit_single_listing_data?.offers_count > 0 &&
                    edit_single_listing_data?.status != 'expired') ||
                  (edit_single_listing_data?.type === 'auction' &&
                    edit_single_listing_data?.auction_data.bids_count > 0 &&
                    edit_single_listing_data?.reserve_price <=
                      edit_single_listing_data?.auction_data.current_bid)
                }
                onPress={() => {
                  if (validationsMesssages() !== true) {
                    setLoading(false);
                    isUploading.current = false;
                    setReload(reLaod + 1);
                  } else {
                    dispatch(setWithDrawItemForSale(true));
                  }
                }}
                btnStyle={[
                  Gutters.xTinyTMargin,
                  {
                    backgroundColor: !(
                      (edit_single_listing_data?.offers_count > 0 &&
                        edit_single_listing_data?.status != 'expired') ||
                      (edit_single_listing_data?.type === 'auction' &&
                        edit_single_listing_data?.auction_data.bids_count > 0 &&
                        edit_single_listing_data?.reserve_price <=
                          edit_single_listing_data?.auction_data.current_bid)
                    )
                      ? Colors.dark_gray_676C6A
                      : Colors.gray_d3d3d3,
                  },
                ]}
                text={withdrawn ? 'Withdraw Listing' : t('common:re_list_item')}
                textStyle={[Fonts.poppinSemiBold24, {color: Colors.white}]}
              />
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* <CustomBottomSheet
        visible={showBottomSheet && !loading}
        setShowBottomSheet={() => setShowBottomSheet(false)}
        height={'80%'}
        icon={false}>
        <View
          style={[
            Layout.alignItemsCenter,
            Gutters.xLargeTPadding,
            Layout.selfCenter,
            {backgroundColor: Colors.white, width: '80%'},
          ]}>
          <Images.svg.markRight.default />
          <TextSemiBold
            text={t('common:your_ad_has_been_uploaded_successfully')}
            textStyle={[
              Fonts.poppinSemiBold24,
              Gutters.smallVMargin,
              Layout.textAlign,
              {color: Colors.black_232C28},
            ]}
          />
        </View>
      </CustomBottomSheet> */}

      <CustomBottomSheet
        visible={showBottomSheet}
        setShowBottomSheet={() => {
          setShowBottomSheet(false);
          isUploading.current = false;
          setReload(reLaod + 1);
        }}
        height={'60%'}
        icon={false}>
        <View
          style={[
            Layout.alignItemsCenter,
            Gutters.largeTPadding,
            Layout.selfCenter,
            {backgroundColor: Colors.white},
          ]}>
          <Images.svg.markRight.default />
          <TextSemiBold
            text={
              showBottomSheetText
                ? showBottomSheetText
                : t('common:your_ad_has_been_uploaded_successfully')
            }
            textStyle={[
              Fonts.poppinSemiBold24,
              Gutters.smallVMargin,
              Layout.textAlign,
              {color: Colors.black_232C28},
            ]}
          />
          <View style={[Gutters.smallTMargin, {width: sWidth(100) - 40}]}>
            <CustomButton
              text={t('common:ok')}
              btnStyle={[{backgroundColor: Colors.primary}]}
              textStyle={[{color: Colors.white}]}
              onPress={() => {
                isUploading.current = false;
                setReload(reLaod + 1);
                if (isEdit) {
                  setShowBottomSheet(false);
                  navigation.goBack();
                } else {
                }
                const popAction = StackActions.pop(4);
                navigation.dispatch(popAction);
                navigation.navigate('HomeContainer' as never);

                // dispatch(currentStack(null));
                // navigation.reset({
                //   index: 0,
                //   routes: [{name: 'HomeContainer'}],
                // });
                setShowBottomSheet(false);
              }}
            />
          </View>
        </View>
      </CustomBottomSheet>

      <Modal
        isVisible={
          // shippingMethods ||
          deleteItemForSale ||
          updateItemForSale ||
          withDrawItemForSale ||
          (isShowUserPermissionDialog && !isEdit)
        }>
        <View style={[Layout.fill, Layout.center]}>
          {/* {shippingMethods && shippingMethodsCheck()} */}
          {isShowUserPermissionDialog && !isEdit && userCheckPermissions()}
          {deleteItemForSale && deleteItemForSaleProductPopUp()}
          {withDrawItemForSale && withDrawItemForSalePopUp()}
          {updateItemForSale && updateItemForSalePopUp()}
        </View>
      </Modal>

      <CustomLoading isLoading={loading} />
    </View>
  );
};

export default ItemProfile;
