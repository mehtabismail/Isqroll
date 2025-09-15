import React, {memo} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {TextSemiBold} from '../../../components';
import MediumText from '../../../components/MediumText';
import {useTheme} from '../../../hooks';
import {sWidth} from '../../../utils/ScreenDimentions';
import {RootState} from '../../../store/store';
import {setStep} from '../../../store/SignUp';
import {toastDangerMessage} from '../../../utils/helpers';

type Props = {};

const StepsSignUp = ({}: Props) => {
  const {Colors, Fonts, Images, Gutters, Layout} = useTheme();
  const step = useSelector((state: RootState) => state.signup.step.selectedTab);
  const stepObj = useSelector((state: RootState) => state.signup.step);
  const {signUpBasic, locationDropDownSelected} = useSelector(
    state => state.signup,
  );

  const dispatch = useDispatch();
  return (
    <View
      style={[
        Layout.selfCenter,
        Layout.row,
        Layout.overflow,
        Layout.justifyContentBetween,
        // Layout.alignItemsCenter,
        Gutters.smallTMargin,
        {
          // width: '90%',
        },
      ]}>
      <TouchableOpacity
        style={[Layout.center]}
        onPress={() => {
          if (step !== 1) {
            dispatch(setStep({selectedTab: 1}));
          }
        }}>
        <View
          style={[
            Layout.center,
            {
              width: 40,
              height: 40,
              borderRadius: 100,
              backgroundColor: step == 1 ? Colors.white : Colors.primary,
            },
          ]}>
          {step == 1 ? (
            <TextSemiBold
              text={'1'}
              textStyle={[
                Fonts.poppinSemiBold24,
                {
                  color: Colors.black_232C28,
                  // marginTop: 5
                },
              ]}
            />
          ) : (
            <Images.svg.tick.default width={20} height={20} />
          )}
        </View>
        <MediumText
          text={t('common:step_one')}
          textStyle={[
            Gutters.littleTMargin,
            Fonts.poppinMed18,
            {
              textAlign: 'center',
              color: step == 1 ? Colors.white : Colors.primary,
            },
          ]}
        />
      </TouchableOpacity>
      <View
        style={[
          // Gutters.largeBMargin,
          Gutters.smallTMargin,
          Gutters.tinyHMargin,
          {
            width: '20%',
            borderWidth: 0.8,
            borderStyle: step == 2 ? 'solid' : step == 3 ? 'solid' : 'dashed',

            borderColor:
              step == 2
                ? Colors.primary
                : step == 3
                ? Colors.primary
                : Colors.dark_gray_676C6A,
            height: 0.1,
          },
        ]}
      />
      <TouchableOpacity
        style={[Layout.center]}
        onPress={() => {
          if (step !== 2) {
            // dispatch(setStep({selectedTab: 2}));
            toastDangerMessage("Press 'Continue' to proceed to the next step");
            // if (stepObj.isFirstStepErr === false) {
            //   dispatch(setStep({selectedTab: 2}));
            // } else {
            //   toastDangerMessage(
            //     "Press 'Continue' to proceed to the next step",
            //   );
            // }
          }
          // if (step == 1) {
          //   if (
          //     !stepObj?.firstStep?.firstName ||
          //     !stepObj?.firstStep?.lastName ||
          //     !stepObj?.firstStep?.email ||
          //     !stepObj?.firstStep?.phone ||
          //     !stepObj?.firstStep?.password ||
          //     !stepObj?.firstStep?.confirmPassword ||
          //     stepObj?.firstStep?.password !=
          //       stepObj?.firstStep?.confirmPassword
          //   ) {
          //     toastDangerMessage('Plese fill all mandatory fields');
          //     // dispatch(setStep({selectedTab: 2}));
          //   } else {
          //     toastDangerMessage(
          //       "Press 'Continue' to proceed to the next step",
          //     );
          //   }
          // }
        }}>
        <View
          style={[
            Layout.center,
            {
              width: 40,
              height: 40,
              borderRadius: 100,
              backgroundColor:
                step == 1
                  ? Colors.dark_gray_676C6A
                  : step == 2
                  ? Colors.white
                  : Colors.primary,
            },
          ]}>
          {step == 1 ? (
            <TextSemiBold
              text={'2'}
              textStyle={[
                Fonts.poppinSemiBold24,
                {
                  // marginTop: 5,
                  textAlign: 'center',
                  color:
                    step == 1
                      ? Colors.black
                      : step == 2
                      ? Colors.black
                      : Colors.primary,
                },
              ]}
            />
          ) : step == 2 ? (
            <TextSemiBold
              text={'2'}
              textStyle={[
                Fonts.poppinSemiBold24,
                ,
                {
                  // marginTop: 5,
                  textAlign: 'center',
                  color:
                    step == 1
                      ? Colors.dark_gray_676C6A
                      : step == 2
                      ? Colors.black
                      : Colors.primary,
                },
              ]}
            />
          ) : (
            <Images.svg.tick.default width={20} height={20} />
          )}
        </View>
        <MediumText
          text={t('common:step_two')}
          textStyle={[
            Gutters.littleTMargin,
            Fonts.poppinMed18,
            {
              textAlign: 'center',
              color:
                step == 1
                  ? Colors.dark_gray_676C6A
                  : step == 2
                  ? Colors.white
                  : Colors.primary,
            },
          ]}
        />
      </TouchableOpacity>
      {/* <View
        style={[
          Gutters.largeBMargin,

          {
            width: '12%',
            borderWidth: 1,
            borderStyle: step == 3 ? 'solid' : 'dashed',
            borderColor: step == 3 ? Colors.primary : Colors.dark_gray_676C6A,
          },
        ]}
      />
      <TouchableOpacity
        style={[Layout.center]}
        onPress={() => {
          if (
            step !== 3 &&
            stepObj.isNumberVerified &&
            stepObj.isFirstStepErr === false &&
            stepObj.isSecondStepVerified === true
          ) {
            if (stepObj.isSecondStepErr) {
              toastDangerMessage(
                "Press 'Continue' to proceed to the next step",
              );
            } else if (signUpBasic?.address !== locationDropDownSelected) {
              toastDangerMessage('Please select address from dropdown');
            } else {
              dispatch(setStep({selectedTab: 3}));
            }
          }
        }}>
        <View
          style={[
            Layout.center,
            {
              width: 40,
              height: 40,
              borderRadius: 100,
              backgroundColor:
                step == 1
                  ? Colors.dark_gray_676C6A
                  : step == 2
                  ? Colors.dark_gray_676C6A
                  : step == 3
                  ? Colors.white
                  : Colors.primary,
            },
          ]}>
          {step == 1 ? (
            <TextSemiBold
              text={'3'}
              textStyle={[
                Fonts.poppinSemiBold24,
                ,
                {
                  marginTop: 5,
                  color:
                    step == 1
                      ? Colors.black
                      : step == 2
                      ? Colors.black
                      : step == 3
                      ? Colors.black
                      : Colors.primary,
                },
              ]}
            />
          ) : step == 2 ? (
            <TextSemiBold
              text={'3'}
              textStyle={[
                Fonts.poppinSemiBold24,
                ,
                {
                  marginTop: 5,
                  color:
                    step == 1
                      ? Colors.black
                      : step == 2
                      ? Colors.black
                      : step == 3
                      ? Colors.black
                      : Colors.primary,
                },
              ]}
            />
          ) : (
            <TextSemiBold
              text={'3'}
              textStyle={[
                Fonts.poppinSemiBold24,
                ,
                {
                  color:
                    step == 1
                      ? Colors.black
                      : step == 2
                      ? Colors.black
                      : step == 3
                      ? Colors.black
                      : Colors.primary,
                },
              ]}
            />
          )}
        </View>
        <MediumText
          text={t('common:package_subscription')}
          textStyle={[
            Gutters.littleTMargin,
            Fonts.poppinMed18,
            {
              textAlign: 'center',
              color:
                step == 1
                  ? Colors.dark_gray_676C6A
                  : step == 2
                  ? Colors.dark_gray_676C6A
                  : step == 3
                  ? Colors.white
                  : Colors.primary,
            },
          ]}
        />
      </TouchableOpacity> */}
    </View>
  );
};

export default StepsSignUp;
