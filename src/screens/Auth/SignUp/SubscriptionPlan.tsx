import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';

import {useTheme} from '../../../hooks';
import {persistor, RootState} from '../../../store/store';
import {
  CardField,
  CardFieldInput,
  createToken,
  useStripe,
} from '@stripe/stripe-react-native';
import CreditCardView from './CreditCardView';
import Subscription from './Subscription';
import CreditCard from './CreditCard';
import {
  CustomBottomSheet,
  CustomButton,
  CustomCheckBox,
  CustomGradientButton,
  CustomLoading,
  CustomSubscriptionCard,
  TextRegular,
  TextSemiBold,
} from '../../../components';
import SemiBoldText from '../../../components/SemiBoldText';
import {
  clearSignUpData,
  setClearSignUpBasic,
  setCongratulation,
  setSignUpUser,
  setSubscriptionFlags,
} from '../../../store/SignUp';
import {
  useLazyGetSubscriptionPlansQuery,
  useSignUpCompleteMutation,
} from '../../../services/auth/signupApi';
import {toastDangerMessage} from '../../../utils/helpers';
import {StackActions} from '@react-navigation/native';
import {clearTransactionIOS, isIosStorekit2, useIAP} from 'react-native-iap';
type Props = {
  navigation: any;
};

const SubscriptionPlan = ({navigation}: Props) => {
  const {Colors, Fonts, Gutters, Images, Layout} = useTheme();

  // const [CardView, setCardView] = useState(false);
  // const [AddCard, setAddCard] = useState(false);
  // const [stripeView, setStripeView] = useState(false);
  // const [subscriptionPlan, setSubscriptionPlan] = useState(true);
  const [requestInProgress, setRequestInProgress] = useState(false);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [changeSubscriptionPlan, setChangeSubscriptionPlan] = useState(false);
  const [selectedCheckBoxTerms, setSelectedCheckBoxTerms] = useState(false);
  const {
    connected,
    products,
    promotedProductsIOS,
    subscriptions,
    purchaseHistory,
    availablePurchases,
    currentPurchase,
    currentPurchaseError,
    initConnectionError,
    finishTransaction,
    getProducts,
    getSubscriptions,
    getAvailablePurchases,
    getPurchaseHistory,
    requestSubscription,
  } = useIAP();

  useEffect(() => {
    const checkCurrentPurchase = async () => {
      try {
        if (
          (isIosStorekit2() && currentPurchase?.transactionId) ||
          currentPurchase?.transactionReceipt
        ) {
          await finishTransaction({
            purchase: currentPurchase,
            isConsumable: true,
          });
        }
      } catch (error) {
        console.log(error, 'error in finish transactiuon');
      }
    };

    checkCurrentPurchase();
  }, [currentPurchase, finishTransaction]);

  const {
    subscription,
    congratulation,
    signUpBasic,
    stripeCard,
    plan_id,
    subscription_plans,
  } = useSelector((state: RootState) => state.signup);
  const {cardViewFlag, addCardFlag, stripeViewFlag, subscriptionPlanFlag} =
    useSelector((state: RootState) => state.signup.subscriptionFlags);
  const [reLoad, setReLoad] = useState(0);

  const {firstStep} = useSelector(state => state.signup.step);

  const [signUpComplete, {isLoading}] = useSignUpCompleteMutation();
  const dispatch = useDispatch();

  const [getSubscriptionPlans] = useLazyGetSubscriptionPlansQuery();

  useEffect(() => {
    getPlansAPIcall();
  }, []);

  // useEffect(() => {
  //   getSubscriptions({
  //     skus: ['670e1ac7f1dbac0d3fa2d8dd'],
  //   })
  //     .then(res => {
  //       console.log(res);
  //     })
  //     .catch(err => console.log(err));
  //   console.log(subscriptions, 'checking subscriptions');
  // }, []);

  // useEffect(() => {
  //   // Fetch the available subscriptions when the component is mounted
  //   if (connected) {
  //     if (requestInProgress) return;
  //     setRequestInProgress(true);
  //   }
  // }, [connected]);

  const getPlansAPIcall = () => {
    getSubscriptionPlans('');
  };
  useEffect(() => {
    setReLoad(reLoad + 1);
  }, [subscription_plans]);

  const signUpWithBasic = async plan => {
    const {user_id, token, ...remainingData} = signUpBasic;
    dispatch(setSignUpUser({plan: plan}));
    setShowBottomSheet(false);
    // subscription
    let data = {
      ...firstStep,
      id: signUpBasic?.user_id,
      platform: Platform.OS,
      ...remainingData,
      plan_id:
        subscription?.plan?.category === 'free'
          ? subscription?.plan?.free_plan?._id
          : subscription?.selected === 0
          ? subscription?.plan?.monthly_plan?._id
          : subscription?.plan?.yearly_plan?._id,
    };
    if (token?.id) {
      data.token = {
        id: token?.id,
        object: 'token',
        card: {
          id: token?.card?.id,
          object: 'card',
          address_city: null,
          address_country: null,
          address_line1: null,
          address_line1_check: null,
          address_line2: null,
          address_state: null,
          address_zip: null,
          address_zip_check: null,
          brand: token?.card?.brand,
          country: 'US',
          cvc_check: token?.card?.cvc_check,
          dynamic_last4: null,
          exp_month: token?.card?.exp_month,
          exp_year: token?.card?.exp_year,
          funding: token?.card?.funding,
          last4: token?.card?.last4,
          name: null,
          networks: {preferred: null},
          tokenization_method: null,
          wallet: null,
        },
        client_ip: token?.client_ip,
        created: token?.created,
        livemode: false,
        type: 'card',
        used: false,
      };
    }

    signUpComplete(data)
      .then(res => {
        // console.log('response=========', JSON.stringify(res));
        // return;
        // dispacth(setSignUpUser({cong: true}));
        // setShowBottomSheet(false);
      })
      .catch(e => {
        toastDangerMessage(e.data.message);
      });

    dispatch(setSubscriptionFlags({cardViewFlag: false}));
  };

  const signUpWithCardDetails = async (transaction: any) => {
    const {user_id, token, ...remainingData} = signUpBasic;
    setShowBottomSheet(false);

    const data_android = {
      ...firstStep,
      id: signUpBasic?.user_id,
      plan_id:
        subscription?.plan?.category === 'free'
          ? subscription?.plan?.free_plan?._id
          : subscription?.selected === 0
          ? subscription?.plan?.monthly_plan?._id
          : subscription?.plan?.yearly_plan?._id,
      card_name: signUpBasic?.nameOnCard,
      date_of_birth: signUpBasic?.date_of_birth,
      gender: signUpBasic?.gender,
      address: signUpBasic?.address,
      country: signUpBasic?.country,
      nz_driver_license: signUpBasic?.nz_driver_license
        ? signUpBasic?.nz_driver_license
        : null,
      passport_number: signUpBasic?.passport_number,
      driver_licence_no: signUpBasic?.driver_licence_no,
      card_version_no: signUpBasic?.card_version_no,
      is_licence_verified: signUpBasic?.is_licence_verified,
      token: {
        id: token?.id,
        object: 'token',
        card: {
          id: token?.card?.id,
          object: 'card',
          address_city: null,
          address_country: null,
          address_line1: null,
          address_line1_check: null,
          address_line2: null,
          address_state: null,
          address_zip: null,
          address_zip_check: null,
          brand: token?.card?.brand,
          country: 'US',
          cvc_check: token?.card?.cvc_check,
          dynamic_last4: null,
          exp_month: token?.card?.exp_month,
          exp_year: token?.card?.exp_year,
          funding: token?.card?.funding,
          last4: token?.card?.last4,
          name: null,
          networks: {preferred: null},
          tokenization_method: null,
          wallet: null,
        },
        client_ip: token?.client_ip,
        created: token?.created,
        livemode: false,
        type: 'card',
        used: false,
      },
      photo: signUpBasic?.photo,
      platform: Platform.OS,
    };

    const data_ios = {
      ...firstStep,
      id: signUpBasic?.user_id,
      plan_id:
        subscription?.plan?.category === 'free'
          ? subscription?.plan?.free_plan?._id
          : subscription?.selected === 0
          ? subscription?.plan?.monthly_plan?._id
          : subscription?.plan?.yearly_plan?._id,
      card_name: signUpBasic?.nameOnCard,
      date_of_birth: signUpBasic?.date_of_birth,
      gender: signUpBasic?.gender,
      address: signUpBasic?.address,
      country: signUpBasic?.country,
      nz_driver_license: signUpBasic?.nz_driver_license
        ? signUpBasic?.nz_driver_license
        : null,
      passport_number: signUpBasic?.passport_number,
      driver_licence_no: signUpBasic?.driver_licence_no,
      card_version_no: signUpBasic?.card_version_no,
      is_licence_verified: signUpBasic?.is_licence_verified,
      token: null,
      photo: signUpBasic?.photo,
      platform: Platform.OS,
      transaction_receipt: {...transaction},
    };
    // return console.log(Platform.OS == 'android' ? data_android : data_ios);
    signUpComplete(Platform.OS == 'android' ? data_android : data_ios)
      .then((res: any) => {
        // dispatch(setSignUpUser({cong: true}));
        // setShowBottomSheet(true);
        // dispatch(setClearSignUpBasic({}));
        // dispatch(clearSignUpData());
        // navigation.dispatch(StackActions.popToTop());
        setRequestInProgress(false);
      })
      .catch(e => {
        toastDangerMessage(e.data.message);
        setRequestInProgress(false);
      });
  };

  const onPressChangePlanFunc = plan => {
    dispatch(
      setSubscriptionFlags({
        cardViewFlag: false,
        subscriptionPlanFlag: true,
      }),
    );
    setChangeSubscriptionPlan(true);
  };

  const addCardRenderView = () => {
    return (
      <View style={[Layout.fullWidth]}>
        {stripeCard?.length > 0 &&
          stripeCard?.map((item, index) => {
            const {exp_month, exp_year, last4, brand} = item?.token?.card;
            return (
              <CreditCard
                cardNumber={last4}
                expDate={exp_month}
                expYear={exp_year}
                brand={brand}
                setAddCard={v =>
                  dispatch(setSubscriptionFlags({addCardFlag: v}))
                }
                nameOnCard={item?.nameOnCard}
              />
            );
          })}
        {/* <TouchableOpacity
          activeOpacity={0.8}
          style={[
            Layout.center,
            Gutters.smallTMargin,
            {
              borderBottomWidth: 1,
              width: '40%',
              borderColor: Colors.primary,
            },
          ]}
          // onPress={() => setAddCard(true)}
        >
          <TextSemiBold
            text={t('common:add_new_card')}
            textStyle={[Fonts.poppinSemiBold20, {color: Colors.primary}]}
          />
        </TouchableOpacity> */}

        {/* <CustomSubscriptionCard
          index={subscription?.index}
          description={subscription?.plan?.description}
          title={subscription?.plan?.name}
          price={`$${
            subscription?.selected === 0
              ? subscription?.plan?.monthly_plan?.amount
              : subscription?.plan?.yearly_plan?.amount
          }`}
        /> */}
        <CustomSubscriptionCard
          index={subscription?.index}
          description={subscription?.description}
          title={subscription?.title}
          price={`$${
            subscription?.selected === 0
              ? subscription?.monthly_price
              : subscription?.monthly_price
          }`}
          selected={subscription}
          onPressChangePlan={onPressChangePlanFunc}
        />
      </View>
    );
  };

  return (
    <View style={[Layout.fullWidth, Layout.fullHeight]}>
      {congratulation ? (
        <View
          style={[
            Layout.fill,
            Layout.alignItemsCenter,
            Gutters.regularTPadding,
            {
              backgroundColor: 'white',
              borderTopEndRadius: 20,
              borderTopStartRadius: 20,
            },
          ]}>
          <Images.svg.bucket.default />
          <SemiBoldText
            text={t('common:congratulation')}
            textStyle={[
              Fonts.poppinSemiBold32,
              Gutters.sRegularTMargin,
              {color: Colors.black_232C28},
            ]}
          />
          <TextRegular
            text={`${t('common:sign_up_message')}${
              subscription?.title
            } Package! `}
            textProps={{
              numberOfLines: 3,
            }}
            textStyle={[
              Fonts.poppinReg20,
              Layout.selfCenter,
              Gutters.smallTMargin,
              {
                color: Colors.black_343434,
                width: '85%',
                textAlign: 'center',
              },
            ]}
          />
          <CustomButton
            text={t('common:continue')}
            backgroundColor={Colors.primary}
            btnStyle={[Gutters.sRegularVMargin, {width: '80%'}]}
            textStyle={[Layout.textTransform]}
            onPress={async () => {
              dispatch(setCongratulation(false));
              dispatch(setClearSignUpBasic({}));
              dispatch(clearSignUpData());
              navigation.dispatch(StackActions.popToTop());
            }}
            textColor={Colors.white}
          />
        </View>
      ) : (
        <>
          {subscriptionPlanFlag && (
            <Subscription
              setSubscriptionPlan={v =>
                dispatch(setSubscriptionFlags({subscriptionPlanFlag: v}))
              }
              setCardView={v =>
                dispatch(setSubscriptionFlags({cardViewFlag: v}))
              }
              // changeSubscriptionPlan={changeSubscriptionPlan}
            />
          )}

          {cardViewFlag && stripeCard?.length < 1 && (
            <CreditCardView
              setCardView={v =>
                dispatch(setSubscriptionFlags({cardViewFlag: v}))
              }
              index={3}
              StripeView={stripeViewFlag}
              setstripeView={v =>
                dispatch(setSubscriptionFlags({stripeViewFlag: v}))
              }
              setAddCard={v => dispatch(setSubscriptionFlags({addCardFlag: v}))}
              onPressChangePlan={onPressChangePlanFunc}
            />
          )}
          {addCardFlag && !subscriptionPlanFlag && addCardRenderView()}
          <View style={[Gutters.smallVMargin]}>
            <View
              style={[
                Layout.row,
                // Layout.alignItemsCenter,
                Gutters.tinyVMargin,
              ]}>
              <CustomCheckBox
                isCard={true}
                selected={selectedCheckBoxTerms}
                setSelected={setSelectedCheckBoxTerms}
                customStyle={[{marginTop: 2}]}
              />
              <View
                style={[
                  Gutters.smallLMargin,
                  Layout.row,
                  Layout.alignItemsCenter,
                  {flexWrap: 'wrap'},
                ]}>
                <Text style={[Fonts.poppinReg18, {color: Colors.gray_C9C9C9}]}>
                  {'I have read and agreed to the '}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate('TermsCondition', {isSignUp: true});
                  }}>
                  <Text
                    style={[
                      Fonts.poppinReg18,
                      {color: Colors.primary, textAlignVertical: 'center'},
                    ]}>
                    {'terms and conditions.'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            {stripeCard?.length < 1 &&
            subscription?.plan?.category !== 'free' ? (
              <CustomGradientButton
                disabled={Platform?.OS == 'ios' ? requestInProgress : true}
                onPress={async () => {
                  if (selectedCheckBoxTerms == false) {
                    toastDangerMessage(
                      'Please read and agree to the Terms and Conditions to create an account.',
                    );
                  } else if (subscription?.plan?.category == 'free') {
                    signUpWithBasic(subscription?.plan);
                  } else {
                    console.log(
                      'starting ...',
                      connected,
                      'checking connection',
                    );
                    // if (connected) {
                    console.log('connected & STARTED ...');
                    // if (requestInProgress) return;
                    setRequestInProgress(true);
                    // await clearTransactionIOS();
                    console.log('proceeds after clearence ...');

                    getSubscriptions({
                      skus: [
                        subscription?.selected === 0
                          ? subscription?.plan?.monthly_plan?._id
                          : subscription?.plan?.yearly_plan?._id,
                      ],
                    })
                      .then(resp => {
                        console.log(resp);
                        requestSubscription({
                          sku:
                            subscription?.selected === 0
                              ? subscription?.plan?.monthly_plan?._id
                              : subscription?.plan?.yearly_plan?._id,
                        })
                          .then(res => {
                            if (res?.transactionReceipt) {
                              signUpWithCardDetails(res);
                            } else {
                              setRequestInProgress(false);
                            }
                            // setRequestInProgress(false);
                          })
                          .catch(err => {
                            console.log(JSON.stringify(err?.message), 'error');
                            Alert.alert(JSON.stringify(err?.message));
                            setRequestInProgress(false);
                          });
                      })
                      .catch(err => {
                        console.log(err);
                        setRequestInProgress(false);
                      });
                    // }
                  }
                }}
                text={t('common:continue')}
                textStyle={[Fonts.poppinBold24]}
              />
            ) : (
              <CustomGradientButton
                onPress={() => {
                  if (selectedCheckBoxTerms == false) {
                    toastDangerMessage(
                      'Please read and agree to the Terms and Conditions to create an account.',
                    );
                  } else if (subscription?.plan?.category == 'free') {
                    signUpWithBasic(subscription?.plan);
                  } else {
                    signUpWithCardDetails('');
                  }
                }}
                text={t('common:continue')}
                textStyle={[Fonts.poppinBold24]}
              />
            )}
            <View style={[Layout.row, Gutters.smallVMargin, Layout.center]}>
              <TextRegular
                textStyle={[Fonts.poppinReg18, {color: Colors.gray_C9C9C9}]}
                text={t('common:have_account')}
              />
              <TouchableOpacity
                style={[Gutters.littleLMargin]}
                activeOpacity={0.8}
                onPress={() => {
                  navigation.navigate('EmailContainer');
                }}>
                <SemiBoldText
                  textStyle={[
                    Fonts.poppinSemiBold20,
                    Layout.textTransform,
                    {
                      color: Colors.primary,
                    },
                  ]}
                  text={t('common:login')}
                />
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}

      <CustomLoading isLoading={isLoading} />
    </View>
  );
};

export default SubscriptionPlan;
